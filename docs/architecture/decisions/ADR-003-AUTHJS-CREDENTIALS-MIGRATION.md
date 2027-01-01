# ADR-003 — Auth.js Credentials and Email Verification

**Status:** Accepted by owner; code implementation completed, external database/email setup pending  
**Date:** 14 December 2026  
**Supersedes:** ADR-002

## Context

The owner replaced the prior Supabase Auth decision with a single email/password identity system using Auth.js, Prisma/PostgreSQL, Argon2id and Resend. The current local environment had pointed at a Supabase pooled host associated with a project shown as Production. No destructive operation may target that database. The original Neon provider choice in this historical ADR is superseded by ADR-004; Auth.js and the migration history remain in force.

## Decision

- Use Auth.js Credentials with JWT sessions. Do not configure an OAuth provider or Auth.js Prisma adapter; Credentials authentication is implemented against the KPIA Prisma user record and requires JWT sessions.
- Store authentication identity in `User` and academy details/role/approval state in one related `Profile`. Existing academy relations continue to reference `Profile`.
- Accept only `PARENT` and `STUDENT` as public requested roles. Keep academy approval separate and pending until a trusted approval action changes it; never let public input assign `ADMIN` or `TUTOR`.
- Preserve required phone/WhatsApp collection and store it on the associated profile.
- Hash passwords with Argon2id. Generate cryptographically random verification/recovery tokens, store only SHA-256 hashes, enforce expiration and consume each token atomically once.
- Send verification and recovery email through Resend's server-side API. A delivery failure leaves the account unverified and allows safe resend; responses stay generic to prevent account enumeration.
- Enforce email/IP request limits in PostgreSQL using atomic upserts. Do not add Redis or a queue.
- Use Auth.js HTTP-only, SameSite cookies, secure production cookies, JWT max age, CSRF protections and a database session-version check at trusted server boundaries. Increment session version on password reset/change.
- Write minimal auth audit events without passwords, raw tokens, email, or raw IP addresses.
- Database provider: see ADR-004 (Supabase PostgreSQL only). `DATABASE_URL` is pooled for app traffic; Prisma CLI config reads `DIRECT_URL`.
- Remove Supabase packages, Auth callbacks/clients, environment variables, and implementation documentation. No storage provider is added while storage is unused.

## Consequences and risks

- Credentials/password handling is now application-owned. The code must maintain password hashing, token lifecycle, rate limits, email deliverability, generic errors, audit hygiene, and session invalidation.
- Auth.js currently documents the Next.js package install as `next-auth@beta`; implementation must pin and record the exact resolved release and its beta status. The package officially supports Next.js 16 and React 19 according to its current package metadata.
- Supabase plan quotas, commercial use terms, backup retention and recovery options must be verified by the owner before production.
- KPIA production requires a commercially permitted Vercel plan and an independently verified recovery arrangement.
- Preserve the existing initial migration and apply it only to the owner's confirmed fresh Supabase development database.
- Resend API keys and Auth.js secrets remain server-only. The owner configures them in local/Vercel secret settings and does not share them in chat.

## Rollout and database safety

1. Generate one new initial Prisma migration from an empty schema while preserving academy models and relationships.
2. Do not reset, migrate or inspect the current Supabase production database destructively.
3. Owner creates a separate Supabase development database and places matching pooled/direct URLs into `.env.local`.
4. Verify the Supabase project ref and development environment before applying the existing initial migration.
5. Use incremental migrations after this baseline. Preview and production use `prisma migrate deploy` only after schema review, backups/recovery checks and owner release approval.

## Official documentation checked

Checked 14 December 2026 (installed versions at implementation): Next.js 16.5.1, React 19.3.1, Auth.js/`next-auth` 5.0.0-beta.32, Prisma 7.10.1, Argon2 0.45.3, Resend 6.44.0, Zod 4.6.7 and Node.js 24.11.0.

- Auth.js Credentials and JWT strategy: https://authjs.dev/getting-started/authentication/credentials, https://authjs.dev/concepts/session-strategies
- Auth.js Next.js installation and Next.js 16 `proxy.ts`: https://authjs.dev/getting-started/installation?framework=Next.js
- Next.js 16 server actions and Proxy docs in the installed package documentation.
- Prisma ORM 7 PostgreSQL pooled/direct URL and migration config: https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql, https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference
- Current database provider and connection method: ADR-004.
- Resend Next.js SDK, domains and API: https://resend.com/docs/send-with-nextjs, https://resend.com/docs/dashboard/domains/introduction
- Argon2id standard: https://www.rfc-editor.org/rfc/rfc9106
- OWASP password storage and forgot-password guidance: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html, https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
