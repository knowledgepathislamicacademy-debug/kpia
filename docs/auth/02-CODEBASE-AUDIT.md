# Authentication Migration Audit

- Existing Next.js 16/React 19 App Router forms, auth shell, button system, role layouts and KPIA styles are reusable.
- Parent/student registration already includes a required phone input and Zod validation. Preserve and persist it.
- The current form actions and session layer are Supabase-specific and will be replaced.
- Prisma has a `Profile` model referenced by academy relations. Preserve those model relationships while adding a separate auth `User` relation.
- Current dependencies include Prisma 7.10.1, `@prisma/adapter-pg`, `pg`, Zod 4.6.7, Next 16.5.1 and Vitest 5.1.2.
- No active file upload/storage client was found. Remove Supabase-specific storage notes without adding a new storage service.
- Preserve the existing initial migration. Do not apply or reset against an unverified database; use only the owner's confirmed fresh Supabase development database.
- The approved migration and implementation sequence is recorded in `01-CODEBASE-AUDIT-AND-IMPLEMENTATION-PLAN.md`.
