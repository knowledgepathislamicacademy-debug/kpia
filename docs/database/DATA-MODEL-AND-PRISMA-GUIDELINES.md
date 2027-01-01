# Database Model and Prisma Guidelines

## 1. Principles
- PostgreSQL is the relational source of truth for academy business data.
- Prisma is the application ORM and migration tool, subject to existing project configuration.
- Auth.js Credentials authenticates users against a Prisma `User` record.
- Store only Argon2id password hashes and SHA-256 hashes of one-time auth tokens in Prisma; never persist raw passwords or tokens.
- Model relationships explicitly and add foreign keys, unique constraints and indexes.
- Use transactions for multi-record business operations.
- Keep historical records where operational/audit requirements require them.

## 2. Conceptual entities

The final schema must be designed after the repository/schema audit and workflow review. Likely entities include:

- `User` — normalized email, password hash, email verification, active status and session version.
- `Profile` — one-to-one academy profile linked to `User`; includes full name, required registration phone, role and separate approval status.
- `AuthToken` — purpose, hashed token, expiry and one-time consumption state.
- `AuthRateLimitBucket` — keyed request hash, hit count and bounded window.
- `AuthAuditEvent` — minimal security event history without credentials or unnecessary PII.
- `Role` / `UserRole` or an equivalent approved permission representation.
- `ParentProfile`
- `StudentProfile`
- `TutorProfile`
- `Programme`
- `ProgrammeRegistration`
- `Cohort` / `Class`
- `Enrolment`
- `TutorAssignment` with effective dates/history
- `Assignment`
- `AssignmentAttachment` if needed
- `Submission` and submission versions
- `SubmissionFile`
- `Feedback` and feedback attachments/audio
- `ClassSession`
- `AttendanceRecord`
- `Payment` / `PaymentTransaction`
- `Notification`
- `ReminderRun` or idempotency record
- `TutorHandover`
- `AuditLog`

These are conceptual candidates, not permission to create all tables at once.

## 3. Important modelling rules
- A parent may be related to multiple student profiles.
- Student-to-parent relationship should support approved guardian relationships.
- Student-to-tutor assignments need history rather than overwriting old tutor links.
- Students join classes through enrolments.
- Assignments belong to classes/cohorts or an explicitly defined audience.
- Submissions reference the student, assignment and version.
- Feedback references the submission/version and author.
- Attendance is per student per class session with uniqueness constraints.
- Payment records distinguish invoice/obligation, provider transaction and confirmed settlement as needed.
- Notifications need recipient, category, read state, created time and idempotency reference.
- Handover records preserve previous and new tutor context.
- Sensitive changes should be auditable.

## 4. Naming and migrations
- Follow existing naming conventions consistently.
- Use enums only for genuinely stable finite states; use relational tables for evolving business entities.
- Add indexes for foreign keys, frequent filters and unique business invariants.
- A fresh initial migration exists at `prisma/migrations/0_init`. Preserve it and apply it only to a confirmed fresh Supabase PostgreSQL development project. Do not reset or migrate the previously configured Supabase production project.
- Avoid destructive migrations without explicit review and a rollback/backup plan.
- Never edit an already-applied production migration to change its history.

## 5. Query discipline
- Paginate large lists.
- Select only fields required by the screen.
- Avoid N+1 queries.
- Scope all user-facing queries by authorization.
- Avoid exposing raw Prisma errors to clients.
