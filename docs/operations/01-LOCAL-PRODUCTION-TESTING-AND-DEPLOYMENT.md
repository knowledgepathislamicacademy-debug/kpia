# Local, Preview and Production Testing & Deployment

## Deployment policy
Deploy an approved milestone to preview, smoke-test it, and promote only after checks and explicit owner approval. Do not push unfinished auth directly to production. Review production migrations and recovery before applying.

## Package and architecture
Use pnpm only. Authentication uses Auth.js Credentials, Prisma 7, Supabase PostgreSQL (hosting only), Argon2id, Zod and Resend. Do not use Supabase Auth/SSR, social OAuth, Redis, queues or duplicate email providers.

## Local testing
Use a fresh Supabase PostgreSQL development database and Resend test/verified sender. Test signup and phone persistence, duplicate email response, verification delivery and single-use, scanner-safe GET, resend cooldown, login/unverified denial, logout, recovery and session version invalidation, approval/role gates, and mobile/desktop UI.

## Checks
Run only scripts present in `package.json`, including `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Run Prisma format/validate and migration checks. Never apply migrations to an unverified or production database.

## Screenshots
Inspect supplied UI references. Capture and inspect actual desktop and mobile screens after local environment setup. Never claim visual review without viewing screenshots.

## Production checklist
- HTTPS domain configured; Vercel plan terms permit commercial use.
- Supabase production project ref and `DATABASE_URL`/`DIRECT_URL` verified.
- Backup retention and restore procedure documented and tested.
- Resend sender domain verified; verification/recovery tested in preview.
- Auth.js secret configured securely; no secret in repository/client bundle.
- Session invalidation and authorization tests pass.
- Migration reviewed and rollback path understood.
