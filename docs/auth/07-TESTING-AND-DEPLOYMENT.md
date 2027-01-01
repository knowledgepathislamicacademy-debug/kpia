# Authentication Testing and Deployment

## Automated checks

Test registration validation/phone persistence, duplicate-email generic result, token hash and expiry, verification single-use, resend cooldown, Argon2id credential checks, unverified login rejection, generic invalid credentials, rate limits, recovery expiry/single-use, session-version invalidation, logout, role/approval and ownership checks.

Run Prisma format/validate, migrations against the owner's confirmed fresh Supabase development database, unit/integration tests, lint, typecheck and production build. No migration command may target an unverified or production database. Preserve the existing initial migration.

## Manual local checks

Use a disposable Supabase development database and a verified Resend sender. Verify delivered registration/recovery mail, links opened in a second browser, scanner-safe GET, POST consumption once, login, logout, password reset, pending approval and protected route denials.

## Preview and production

Set Auth.js, Supabase PostgreSQL and Resend environment values separately in Vercel Development, Preview and Production. Test preview email delivery and cookies before release. Verify Vercel commercial-use terms, Supabase plan limits/backup retention and recovery procedure. Apply production migrations only after review, backup/recovery confirmation and explicit release approval.
