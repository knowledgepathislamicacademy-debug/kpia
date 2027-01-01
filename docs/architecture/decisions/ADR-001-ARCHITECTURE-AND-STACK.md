# ADR-001 — Modular Monolith and Technology Baseline

**Status:** Accepted baseline; verify compatibility against the actual repository before implementation.

## Context
KPIA is a small growing academy requiring public marketing pages and several related operational dashboards. The system should be maintainable and cost-conscious without premature distributed infrastructure.

## Decision
- Next.js App Router + TypeScript.
- Tailwind CSS + shadcn/ui using the selected Base UI library.
- Motion for purposeful animation.
- pnpm.
- Supabase PostgreSQL for application persistence only. Supabase Auth and Storage are not used.
- Prisma ORM.
- Auth.js Credentials for email/password authentication; no social providers.
- Do not add object storage while file/audio features are unimplemented. Re-evaluate Cloudflare R2 when an approved feature requires storage.
- Resend for transactional email.
- Paystack for approved online payment processing.
- Vercel or commercially suitable compatible hosting.
- Modular monolith.

## Consequences
- Clear module boundaries within one deployable application.
- One relational database with constraints and transactions.
- Auth.js manages identity, Supabase hosts PostgreSQL, and Resend sends transactional email.
- Provider free-tier limits and commercial-use terms must be checked before production.
- No microservices unless an evidenced requirement and approved ADR justify them.
