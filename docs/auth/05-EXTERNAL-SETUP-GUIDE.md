# External setup: Supabase PostgreSQL, Resend and Vercel

This guide describes owner-operated dashboard steps; no external configuration was performed in this change. Auth.js handles authentication, Prisma handles database access, Supabase provides PostgreSQL hosting only, and Resend sends verification and recovery email. Do not enable Supabase Auth, Google OAuth, or other social login for this application. Never share secrets in chat or commit them.

## 1. Create and identify a development database

1. In the Supabase Dashboard, create a **separate development project**. Do not reuse a project labelled Production or any database that contains data you need to retain.
2. Open **Project Settings → General** (or the project overview) and copy the project reference. Put it in `SUPABASE_PROJECT_REF`; this value is not a password.
3. Open **Connect** in the project dashboard. Select the connection string/URI options for PostgreSQL.
4. For runtime `DATABASE_URL`, select the **Transaction pooler** (pool mode transaction), normally port `6543`. Preserve `sslmode=require` and add `pgbouncer=true` if it is not already present. The username format may include the project reference, such as `postgres.<project-ref>`.
5. For `DIRECT_URL`, use the **Direct connection** on port `5432` when the machine/runner can reach Supabase's direct IPv6 endpoint. If not, select the **Session pooler** on port `5432`. Do not use the transaction pooler for Prisma migrations.
6. Store both values only in `.env.local`. Use the actual username/password displayed for that project; do not paste them into chat.
7. Set `DATABASE_ENVIRONMENT=development` locally. The application checks this value, the Vercel environment and project ref to avoid connecting auth flows to a mismatched database.

For production, follow Supabase's Prisma guidance on a restricted database role rather than using a highly privileged owner credential where practical. If you create a dedicated role, apply least privilege and use the matching username in both URLs. Never expose a database URL through a `NEXT_PUBLIC_` variable.

## 2. Configure Resend

1. In Resend, add the academy's sending domain and follow the displayed DNS instructions at the DNS provider for that domain.
2. Publish the exact SPF/DKIM records Resend provides. Add the recommended DMARC policy for the domain, coordinating with any existing mail provider so you do not overwrite its SPF record.
3. Wait for Resend to mark the domain verified, then create a server-side API key with the minimum required sending scope.
4. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` in `.env.local`. Use a sender address on the verified domain.
5. Trigger registration and password recovery in local development and verify delivery, links, spam placement and the final redirect URL.

Supabase Auth email settings and SMTP configuration are not used. The app sends auth email through its Resend integration.

## 3. Configure Vercel environments

In the Vercel project, open **Settings → Environment Variables**. Configure the following per environment; use separate Supabase projects/databases and secrets for Development, Preview and Production where possible.

| Variable               | Value                                                              | Secret? |
| ---------------------- | ------------------------------------------------------------------ | ------- |
| `DATABASE_URL`         | Matching Supabase transaction-pooler URL (port 6543)               | Yes     |
| `DIRECT_URL`           | Matching direct URL, or session-pooler URL (port 5432)             | Yes     |
| `SUPABASE_PROJECT_REF` | Matching project's reference                                       | No      |
| `DATABASE_ENVIRONMENT` | `development`, `preview` or `production`, matching Vercel's target | No      |
| `AUTH_SECRET`          | Unique high-entropy secret for this environment                    | Yes     |
| `NEXT_PUBLIC_APP_URL`  | Canonical base URL for this environment                            | No      |
| `RESEND_API_KEY`       | Resend server API key                                              | Yes     |
| `AUTH_EMAIL_FROM`      | Verified sender address/name                                       | No      |

Also configure any maintenance-mode variables documented in `.env.example` if that feature is used. Do not add Supabase Auth keys, Google OAuth credentials or database secrets as public variables.

For local development, `DATABASE_ENVIRONMENT` must be `development`. For Vercel Preview it must be `preview`, and for Production it must be `production`; the app intentionally rejects mismatched values. Preview deployments need an allowed Resend sender and callback/base URL appropriate to the preview. Confirm Auth.js callback/URL behavior from the current implementation before relying on dynamic preview hostnames.

## 4. Apply the preserved Prisma migration safely

This repository already contains its initial migration. Do not regenerate it, delete migration history, run `migrate reset`, or run `db push`.

After confirming `.env.local` points only to the intended fresh development Supabase project:

1. Run `pnpm exec prisma validate`.
2. Run `pnpm exec prisma migrate status` and confirm the expected target/project before making changes.
3. Apply the preserved migration using `pnpm exec prisma migrate deploy`.
4. Verify the tables and `_prisma_migrations` record in Supabase's Table Editor or SQL Editor, then run the application's tests and registration flow.

`prisma.config.ts` loads `.env.local` and uses `DIRECT_URL` for CLI migrations; runtime Prisma uses `DATABASE_URL`. Never run these commands against an unknown target or production without a reviewed migration, recovery plan and explicit release approval.

## 5. Verify database connection without disclosing credentials

With the environment file configured locally, run `pnpm exec prisma validate` and `pnpm exec prisma migrate status`. To test live runtime queries, use the project's test suite or registration flow after the fresh development migration is applied. Do not print connection strings in logs or terminal transcripts. If direct connection fails, check the project's Connect guidance and use the Session pooler for CLI access; verify that runtime uses the Transaction pooler.

## 6. Production release checks

Before launch, the owner must verify the selected Vercel plan permits the academy's commercial use, check current Supabase plan limits and backup/point-in-time recovery entitlements, define acceptable recovery point/time objectives, and perform a restore drill. Confirm domain DNS and TLS, environment variable scopes, Resend domain verification, email deliverability, production callback/base URLs, and a tested production-compatible migration/recovery procedure. Do not promote or migrate production until these checks pass.

### Official provider references checked 2026-12-14

- [Supabase: Prisma](https://supabase.com/docs/guides/database/prisma)
- [Prisma ORM 7: PostgreSQL connection URLs](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)
- [Prisma: PgBouncer](https://docs.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections/pgbouncer)
- [Supabase Prisma troubleshooting](https://supabase.com/docs/guides/database/prisma/prisma-troubleshooting)
