# Knowledge Path Islamic Academy (KPIA)

A responsive online academy and learning management platform for Arabic and Islamic education. It centralises programme discovery, parent/student/tutor management, classes, assignments, submissions, feedback, schedules, attendance, payment tracking and academy communication.

## Current project baseline

- Next.js App Router + TypeScript
- Tailwind CSS + shadcn/ui (Base UI selection)
- Motion where appropriate
- pnpm
- Supabase PostgreSQL (database hosting only; Supabase Auth is not used)
- Prisma ORM
- Auth.js Credentials for email/password authentication
- Argon2id password hashing and mandatory email verification
- Resend transactional email
- Paystack for approved online payment flows
- Vercel or commercially suitable compatible hosting
- Modular monolith architecture

Read `AGENTS.md` before making changes.

Authentication uses Auth.js Credentials for email/password only. Prisma accesses Supabase PostgreSQL; Resend sends verification and recovery messages. Google OAuth and other social sign-in are excluded. See `docs/auth/` and ADR-004 for the current architecture and manual Supabase/Resend setup.

## Documentation

Start with:
1. `docs/PROJECT_OVERVIEW.md`
2. `docs/PRODUCT_REQUIREMENTS.md`
3. `docs/architecture/SYSTEM_ARCHITECTURE.md`
4. `docs/architecture/decisions/`
5. `docs/operations/DEVELOPMENT_ROADMAP.md`
6. `docs/operations/ENGINEERING_WORKFLOW.md`

Module specifications live in `docs/modules/`. Integration instructions live in `docs/integrations/`. Authentication-specific documentation lives in `docs/auth/`.

## Current status

The repository's actual implementation status must be established by codebase audit. Do not assume that a documented feature has already been implemented.

## Package manager

Use pnpm only. Preserve `pnpm-lock.yaml`.

## Development commands

Inspect `package.json` and use the scripts that actually exist. Do not assume scripts or environment variables that have not been verified.
