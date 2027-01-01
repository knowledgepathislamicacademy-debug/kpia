# KPIA Development Roadmap

This is a recommended sequence. The codebase audit and approved scope determine exact ordering and whether some work already exists.

## Phase 0 — Repository audit and project foundation
- Inspect current project, dependencies, routes, design tokens, Prisma config and deployment.
- Reconcile documentation with actual implementation.
- Confirm environment strategy and commercial hosting plan.
- No unnecessary restructuring.

## Phase 1 — Public marketing website
- Home.
- About academy.
- Programmes catalogue and programme detail.
- Contact/inquiry.
- Registration entry points.
- Header/footer, responsive navigation, SEO, accessibility.
- Deploy and validate public pages.

## Phase 2 — Authentication and access foundation
- Auth.js Credentials with Argon2id password verification.
- Mandatory email verification and password recovery using single-use tokens.
- Resend transactional mail and Prisma-backed identities.
- Login/logout.
- Password recovery.
- Application profile reconciliation.
- Role and server-side authorization foundation.
- External setup and production verification.

## Phase 3 — Database and administration foundation
- Finalise core data model based on approved workflows.
- Admin shell and navigation.
- User/profile administration.
- Audit events and permission policies.

## Phase 4 — Programmes and registration
- Programme CRUD.
- Public registration forms.
- Registration review and status.
- Parent/student profile linkage.
- Onboarding.

## Phase 5 — Tutor, student and class management
- Tutor profiles and approvals.
- Student profiles.
- Tutor matching/assignment.
- Cohorts/classes/enrolments.
- Rule-based class placement with admin override.

## Phase 6 — Academic workflows
- Class schedules and meeting links.
- Assignments.
- Text/file/audio submissions.
- Written/audio feedback.
- Attendance.
- Tutor handover records.


## Phase 7 — Dashboard UI Polish, Fixes & Pre-Payment Readiness

## Phase 8 — Payments and notifications
- Payment ledger/status.
- Paystack test integration and server verification.
- Manual payment reconciliation.
- In-app notification centre.
- Resend transactional events.
- One daily idempotent reminder job.



## Phase 9 — Hardening and launch
- Full role/ownership testing.
- Privacy/security review.
- File access testing.
- Payment/webhook testing.
- Accessibility and responsive review.
- Performance and query review.
- Production smoke tests, backups/rollback and monitoring.

Do not start a later phase by implementing all its features at once. Break each phase into approved milestones.
