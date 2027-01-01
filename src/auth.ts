import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import argon2 from "argon2";
import { loginSchema } from "@/validations/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
    updateAge: 60 * 15, 
  },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const address =
          request.headers.get("x-real-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "unknown";
        if (
          !(await checkRateLimit(
            `login-email:${parsed.data.email}`,
            8,
            15 * 60,
          ))
        )
          return null;
        if (!(await checkRateLimit(`login-ip:${address}`, 60, 15 * 60)))
          return null;
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { profile: true },
        });
        if (!user || !user.profile) return null;
        if (!user.profile.isActive || !user.emailVerifiedAt) {
          await prisma.authAuditEvent.create({
            data: { userId: user.id, type: "ACCOUNT_BLOCKED" },
          });
          return null;
        }
        const valid = await argon2
          .verify(user.passwordHash, parsed.data.password)
          .catch(() => false);
        if (!valid) {
          await prisma.authAuditEvent.create({
            data: { userId: user.id, type: "LOGIN_FAILED" },
          });
          return null;
        }
        await prisma.authAuditEvent.create({
          data: { userId: user.id, type: "LOGIN_SUCCEEDED" },
        });
        return {
          id: user.id,
          email: user.email,
          name: user.profile.fullName,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = (
          user as typeof user & { sessionVersion: number }
        ).sessionVersion;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.sessionVersion = Number(token.sessionVersion ?? -1);
      }
      return session;
    },
  },
});
