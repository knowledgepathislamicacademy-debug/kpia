# Knowledge Path Islamic Academy (KPIA)

Private repository for the online academy and learning management platform supporting Arabic and Islamic education, programme discovery, role-based portals (parent, student, tutor, admin), classes, assignments, attendance, payments, and bilingual (`en` / `ar`, RTL-aware) marketing experiences.

> **Privacy & Security Notice:** This codebase is private. Do not commit secrets, `.env*` files, database dumps, API keys, webhook payloads, student/parent PII, or internal screenshots/exports. Share only sanitized excerpts during reviews.

## Tech Stack & Package Manager

- **Framework:** Next.js (App Router) + TypeScript
- **UI & Styling:** Tailwind CSS, shadcn/ui (Base UI), motion primitives where appropriate
- **Database & ORM:** Supabase PostgreSQL (hosting only) via Prisma ORM
- **Auth & Security:** Auth.js Credentials (email/password only; no social OAuth), Argon2id, mandatory email verification, Turnstile on public forms
- **Integrations:** Resend (transactional email), Paystack (approved online payments)
- **Package Manager:** `pnpm` only — preserve `pnpm-lock.yaml`

## Project Structure

```text
src/
├── app/
│   ├── (marketing)/          # Home, /about, /programmes, /contact (Server + Client splits)
│   └── ...                   # Auth & portal route groups
├── components/
│   ├── marketing/            # Section & page UI (about/, programmes/, contact/, forms)
│   ├── motion/
│   ├── security/
│   └── ui/
├── config/                   # Academy contact & platform configuration
├── i18n/
│   ├── dictionaries/         # en.ts, ar.ts, shared Dictionary types
│   └── locale-context.tsx
└── lib/                      # Data access, validation, domain helpers
docs/
├── PROJECT_OVERVIEW.md
├── PRODUCT_REQUIREMENTS.md
├── architecture/
│   ├── SYSTEM_ARCHITECTURE.md
│   └── decisions/            # ADRs (e.g., ADR-004)
├── auth/
├── integrations/
├── modules/
└── operations/
    ├── DEVELOPMENT_ROADMAP.md
    └── ENGINEERING_WORKFLOW.md
