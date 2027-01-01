# ADR-004: Supabase PostgreSQL as the sole database host

- Status: Accepted
- Date: 2026-12-14

## Decision

Use Supabase PostgreSQL for database hosting only. Auth.js Credentials handles email/password authentication and sessions; Prisma is the only application database access layer; Resend sends verification and password-recovery email; Argon2id hashes passwords; Zod validates inputs. Supabase Auth, Supabase Storage/client SDKs, Google OAuth, other social sign-in, and Neon are not part of the architecture.

Use the Supabase transaction pooler (port 6543) for server runtime queries where the deployment is serverless, with `pgbouncer=true`. Use the direct PostgreSQL connection for Prisma migrations when the network supports it. Where direct IPv6 connectivity is unavailable, use Supabase's session pooler on port 5432 for CLI/migrations. Never use the transaction pooler for migrations.

Prisma 7 reads `DIRECT_URL` through `prisma.config.ts`; the application adapter reads `DATABASE_URL`. Keep the existing initial migration and apply it to the owner's confirmed fresh Supabase development database with `prisma migrate deploy`. Do not reset, recreate, or apply migrations to any database until its environment and project ref are verified. No migration or external database operation is performed as part of this code-only provider correction.

## Consequences

- The owner supplies separate matching database credentials and project references for development, preview and production.
- Runtime database-target validation requires `SUPABASE_PROJECT_REF` and `DATABASE_ENVIRONMENT` to agree with the selected Supabase host and deployment environment.
- Pool sizes must remain small because each serverless instance owns a PostgreSQL pool.
- Supabase Auth settings, callback URLs and SMTP are irrelevant to this architecture. Auth mail comes from Resend through application code.
- The owner must independently assess commercial-use terms, backups, retention and a tested recovery procedure before production.

## Official references checked 2026-12-14

- [Supabase: Prisma](https://supabase.com/docs/guides/database/prisma)
- [Prisma ORM 7: PostgreSQL connection URLs](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)
- [Prisma: PgBouncer](https://docs.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections/pgbouncer)
