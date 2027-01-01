# Authentication Dependencies and Cost Controls

Existing dependencies to reuse: Next.js 16.5.1, React 19.3.1, Prisma ORM/client 7.10.1, PostgreSQL `pg` adapter, Zod 4.6.7 and Vitest 5.1.2.

Required additions: Auth.js `next-auth` (current official install uses `@beta`), an Argon2id Node package, and Resend's Node SDK. Remove `@supabase/ssr` and `@supabase/supabase-js`. Do not add the Prisma Auth.js adapter for Credentials; this flow manually loads its Prisma identity and uses JWT strategy.

Use Supabase PostgreSQL transaction-pooled runtime and direct (or session-pooled) Prisma CLI connection URLs as documented in ADR-004, Resend API transactional email and PostgreSQL rate-limit rows. Supabase hosts PostgreSQL only. Do not add Redis, a queue, a second email provider, Supabase Auth, Supabase client SDKs or file storage. Verify package versions, Node/Vercel compatibility and provider limits before release.

Current Auth.js Next.js documentation installs `next-auth@beta`; its beta status is a known dependency risk. Pin through `pnpm-lock.yaml`, verify its installed peer support for Next.js 16/React 19, and monitor the stable release status before production.
