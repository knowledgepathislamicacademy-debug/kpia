# Authentication Documentation

The owner-approved authentication architecture is Auth.js Credentials, Prisma/PostgreSQL, Argon2id and Resend API. Authentication is email/password only. There are no social providers.

Read ADR-003 and `01-CODEBASE-AUDIT-AND-IMPLEMENTATION-PLAN.md` first. The owner approved this migration. The current local database variables still point to the previous Supabase pooler and are not safe migration targets.

- `01-ENGINEERING-DECISIONS.md` — security and architecture decisions.
- `02-AUTHENTICATION-ARCHITECTURE.md` — application boundaries and data model.
- `03-AUTHENTICATION-FLOWS.md` — registration, verification, login and recovery.
- `04-SECURITY-REQUIREMENTS.md` — security acceptance criteria.
- `05-EXTERNAL-SETUP-GUIDE.md` — Supabase PostgreSQL, Resend and Vercel browser setup.
- `06-UI-AND-ACCESSIBILITY.md` — screens and states.
- `07-TESTING-AND-DEPLOYMENT.md` — verification matrix and releases.
- `08-COST-AND-DEPENDENCIES.md` — versions and cost controls.
- `REFERENCES.md` — official documentation sources.
