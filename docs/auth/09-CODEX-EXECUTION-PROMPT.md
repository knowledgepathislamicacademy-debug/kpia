# Authentication Implementation Guidance

The owner approved the migration in ADR-003. Read root instructions, ADR-003 and the auth plan. Implement only the auth migration scope. Do not add social providers or other academy modules. Keep the phone field required throughout Parent/Student registration.

Follow the ordered plan in `01-CODEBASE-AUDIT-AND-IMPLEMENTATION-PLAN.md`; preserve academy schema relationships and marketing work. Supabase is now the PostgreSQL host only; Supabase Auth is excluded. Preserve the existing initial migration and apply it only after a fresh Supabase development database is verified. Use pnpm exclusively and never expose secrets.

Report package versions/beta status, security checks, tests, screenshots, database target/migration status, manual Supabase PostgreSQL/Resend/Vercel setup, preview status and limitations.
