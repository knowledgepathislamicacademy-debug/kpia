# Environment and Deployment Standards

## Environments

- Local development.
- Preview/staging.
- Production.

Use separate Supabase PostgreSQL projects/databases for Development, Preview and Production, with distinct secrets and a matching `SUPABASE_PROJECT_REF` and `DATABASE_ENVIRONMENT` in each environment. Never point local development at Production. Keep `.env.local` untracked and maintain `.env.example` with placeholders only.

## Authentication environment

Current auth/database variables: `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `DATABASE_URL` (Supabase transaction-pooler application connection), `DIRECT_URL` (Supabase direct connection or session-pooler migration connection), `SUPABASE_PROJECT_REF` (non-secret project identifier), `DATABASE_ENVIRONMENT`, `RESEND_API_KEY` (server-only), and `AUTH_EMAIL_FROM` (verified sender). Never expose secrets with `NEXT_PUBLIC_`.

Set each environment through its local secret file or Vercel **Settings → Environment Variables**. Never add Supabase Auth API keys; no Google OAuth or other social provider is supported.

## Database migrations

Use Prisma ORM 7 and incremental migrations. Prisma config points migrations at `DIRECT_URL`; application runtime uses the transaction-pooled `DATABASE_URL` with PgBouncer compatibility. Check project ref and environment before any database command. Apply the existing initial migration only to a confirmed fresh Supabase development database. Never reset or regenerate migration history for a provider switch, and never reset production.

## Deployment

- Preview per approved milestone; test actual email delivery, cookies, verification links and recovery.
- Production only after acceptance and explicit owner approval.
- Verify domain, HTTPS, provider configuration and secure variables.
- Confirm selected Vercel plan permits commercial use and supports operational needs.
- Review Supabase backup/recovery and migration rollback before release.

## Production smoke test

- Public pages load.
- Email registration, verification, login/logout and recovery work.
- Protected routes reject unverified, inactive, pending-approval and wrong-role users.
- Server actions and route handlers enforce authorization independently.
- Logs contain no secrets, passwords, raw tokens or unnecessary PII.
