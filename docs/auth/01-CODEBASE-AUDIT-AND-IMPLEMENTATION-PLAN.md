# Authentication Migration Audit and Plan

**Status:** Owner-approved implementation in progress  
**Decision source:** Owner's revised authentication requirements supplied 13 December 2026.

## Audit findings

- Next.js 16.5.1, React 19.3.1, Prisma ORM 7.10.1, Zod 4.6.7 and `pnpm@10.33.0` are installed.
- Existing KPIA registration, login, verification, forgot-password and reset-password screens use branded App Router forms, `useActionState`, `AppButton`, responsive layouts and accessible labels/errors.
- Parent/student registration already includes a required phone/WhatsApp input and server-side Zod validation. Preserve it through the action, user/profile transaction and tests.
- At the time of the original audit, server actions, callback, proxy, profile reconciliation and session helpers were coupled to Supabase Auth. The approved Auth.js implementation has since replaced that identity layer; preserve it.
- The existing Prisma `Profile` model is also the foreign-key target for academy relations. Keep those relations and introduce a distinct `User` identity model with a one-to-one `Profile`; remove Supabase identity IDs and put authentication email/password/verification/session-version data on `User`.
- Existing public registration accepts only `PARENT` and `STUDENT`; continue to reject `ADMIN` and `TUTOR`. Track academy approval separately from authentication and email verification.
- The current migration directory contains the approved initial migration. Preserve it; do not regenerate or delete migration history for this database-provider correction.
- At the time of the audit, `.env.local` pointed `DATABASE_URL` and `DIRECT_URL` at a Supabase pooled host shown as Production. Do not reset or migrate that database. The current approved provider is Supabase PostgreSQL only; configure a separate fresh development database and follow ADR-004.
- Supabase Auth packages/callbacks/client integration are excluded from the approved architecture. Supabase PostgreSQL is the database host only; do not add a Supabase Auth, Storage or client SDK dependency.

## Approved architecture

- Auth.js / NextAuth Credentials provider with JWT sessions (the current official setup guide uses `next-auth@beta`; record the exact resolved version and beta status).
- Prisma/PostgreSQL identity and profile data, hosted on Supabase PostgreSQL as documented in ADR-004.
- Argon2id password hashes; raw passwords never enter Prisma.
- Random, single-use verification and recovery tokens; only SHA-256 token hashes persist.
- Resend API for confirmation and recovery emails, with generic responses and retryable resend flows.
- PostgreSQL-backed atomic rate-limit buckets; no Redis.
- Auth audit events without raw credentials, tokens, email addresses or IP addresses.
- Approval status separate from account identity, email verification and active/disabled status.
- Parent/student selection is validated server-side and may set only those two requested roles. No public path grants tutor/admin.

## Implementation sequence

1. Preserve the existing Auth.js Credentials registration, verification, recovery, session and authorization flows.
2. Change only database provider configuration from Neon to Supabase PostgreSQL and update instructions/references. Do not install a Supabase SDK or Supabase Auth.
3. Keep the Prisma schema and existing initial migration intact; validate config and migration status only against a confirmed fresh Supabase development database.
4. Run local automated tests, lint, typecheck and production build. The owner handles external configuration, browser tests and preview deployment.

## Database safety gate

Do not run `migrate reset`, `migrate dev`, `migrate deploy`, `db push`, or other schema-changing database commands against an unverified `.env.local` target. Preserve the existing initial migration and apply it only after the owner confirms a fresh Supabase development database. The owner must store connection strings in the local environment file; never request or print them in chat.

## External setup required

- Owner creates a fresh Supabase development project/database and stores pooled `DATABASE_URL` plus direct or session-pooler `DIRECT_URL` locally.
- Owner verifies a sending domain in Resend, creates a restricted API key, and stores it locally as `RESEND_API_KEY`; set `AUTH_EMAIL_FROM` to a sender on that verified domain.
- Owner configures corresponding Development/Preview/Production environment variables and domain settings in Vercel before live testing/deployment.

