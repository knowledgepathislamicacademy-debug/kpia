# Initial administrator account

Public registration intentionally accepts only Parent and Student. Do not add an administrator role choice to the signup form. Bootstrap the first administrator by promoting a verified account from the owner-controlled database dashboard.

## 1. Register and verify the account

1. Register with the intended administrator's email using the normal Parent or Student form.
2. Complete the email verification link.
3. Confirm that sign-in works and that the account reaches its pending-approval dashboard gate.

## 2. Confirm the exact database target and account

1. Sign in to the [Supabase Dashboard](https://supabase.com/dashboard).
2. Select the intended project. Confirm the project name and reference carefully; do not run this procedure against a project marked Production while setting up development.
3. Open **SQL Editor** and start a new query.
4. Replace the example email in this read-only query with the registered address, then run it:

```sql
SELECT
  u.email,
  u."emailVerifiedAt",
  p.id AS "profileId",
  p.role,
  p."approvalStatus",
  p."isActive"
FROM "User" AS u
JOIN "Profile" AS p ON p."userId" = u.id
WHERE lower(u.email) = lower('admin@example.com');
```

Verify it returns exactly one row, the email is verified, and the profile is the account you intend to promote. If it returns no rows or more than one row, stop and investigate before making a change.

## 3. Promote the verified profile

Replace the same email in this statement and run it only after confirming the target project and query result:

```sql
UPDATE "Profile" AS p
SET
  role = 'ADMIN'::"UserRole",
  "approvalStatus" = 'APPROVED'::"AccountApprovalStatus",
  "isActive" = TRUE,
  "updatedAt" = CURRENT_TIMESTAMP
FROM "User" AS u
WHERE p."userId" = u.id
  AND lower(u.email) = lower('admin@example.com')
  AND u."emailVerifiedAt" IS NOT NULL
RETURNING u.email, p.id, p.role, p."approvalStatus", p."isActive";
```

Confirm exactly one returned row shows `ADMIN`, `APPROVED`, and active. This bootstrap update does not create an `AdminAuditLog` entry because no administrator actor exists yet; subsequent role and access changes should use the dashboard's audited user-management action.

## 4. Sign in and verify access

Sign out, then sign in again using the account's existing password. It should open `/portal/admin`. Confirm the Users and Audit logs pages load. Keep a second verified administrator account for recovery before disabling or demoting the first one.

## Safety notes

- Never paste the database password or connection string into chat.
- Do not store an administrator password in SQL or a seed file. Passwords remain managed through the normal Argon2id registration and recovery flows.
- Apply the existing Prisma migrations to the intended database before running these queries.
- Use this direct database bootstrap only for the first owner-controlled administrator. All later administrator changes should use the application so they are validated, protected against removing the last active administrator, and audited.
