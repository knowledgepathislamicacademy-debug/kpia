# Authentication Architecture

## Components

| Component | Responsibility |
|---|---|
| Next.js App Router | Branded forms, server actions, Auth.js route handler and protected page composition |
| Auth.js Credentials | Email/password sign-in, JWT session cookies and CSRF protection |
| Argon2id | Password hash creation and verification |
| Prisma + Supabase PostgreSQL | User, profile, auth tokens, rate-limit buckets and audit records. Supabase is hosting only; see ADR-004. |
| Resend | Verification and password-recovery email delivery |
| Zod | Validation at server action and credential-provider boundaries |

## Data ownership

- `User` owns normalized unique email, Argon2id hash, email verification timestamp, session version and account active status.
- `Profile` belongs one-to-one to `User`, stores full name, required phone, role, approval status and academy profile fields.
- Existing academy relations continue to reference `Profile` IDs.
- `AuthToken` stores only SHA-256 hashes, purpose, expiration and consumed timestamp.
- `AuthRateLimitBucket` stores keyed hashes and bounded windows, not raw email or IP.
- `AuthAuditEvent` stores event kind, optional user ID and timestamp; no secrets or unnecessary personal data.

## Session and access

Auth.js Credentials requires JWT sessions. Cookies are HTTP-only, SameSite and Secure in production; use Auth.js defaults and secret configuration. Auth.js owns its CSRF checks. JWT contents are not authorization truth: protected server operations load the current user/profile from Prisma and check verification, active status, session version, role, approval and resource ownership. Increment `sessionVersion` after password reset/change so all previously issued JWTs fail the server-side version check.

Next.js 16 `src/proxy.ts` is a coarse routing gate only. Every protected layout, action, route handler and data service must independently call a server-side authorization helper.

## Failure handling

Create user/profile/token atomically before sending mail. Resend failure leaves a pending, unverified account that can request a new verification email. Never mark verified because email sending succeeded. Never reveal duplicate or unknown email status through public responses.
