# User Roles and Permission Boundaries

## Roles in scope
- Public visitor/prospect.
- Parent/guardian.
- Student.
- Tutor.
- Administrator.
- Additional staff roles only if the academy confirms their responsibilities.

## Role assignment
- Public registration never grants ADMIN or TUTOR.
- Parent/student/tutor status is established through approved onboarding/administration workflows.
- Authentication identity is separate from academy role.
- Role changes require trusted server-side actions and audit records.

## Permission principles

| Capability | Parent | Student | Tutor | Admin |
|---|---|---|---|---|
| View own profile | Yes | Yes | Yes | As permitted |
| View linked child | Yes | No | Only assigned learner context | Yes |
| View own assignments | Via linked child as policy allows | Yes | Assigned class context | Yes |
| Submit assignment | No, unless explicitly allowed | Yes | No | Support/admin override if approved |
| Give feedback | No | No | Assigned submissions | Yes |
| Record attendance | No | No | Assigned sessions | Yes |
| Manage programmes | No | No | No | Yes |
| Manage tutor assignments | No | No | No | Yes |
| View payment records | Linked children | No by default | No | Yes |
| Manage roles | No | No | No | Explicitly authorised admin only |

This is an initial permission matrix. Confirm detailed guardian/student visibility and staff roles before implementing each workflow.

## Enforcement
Every server operation must check authenticated user, role, resource relationship and requested action. UI hiding is not security.

## Phase 3 dashboard foundation
- Every operational role route has a server-side role boundary, and dashboard data reads repeat authorization in the server data layer.
- Every verified, active role may view its own safe dashboard overview while academy approval is pending; this does not grant access to other roles or to restricted sections/core features.
- Unapproved accounts receive an approval message when selecting a locked dashboard section or trying to open it directly. Both UI navigation and server route/data/action boundaries enforce this restriction.
- Pending and rejected accounts receive no cross-account administrative data; dashboard summaries are empty until approval.
- A verified PROSPECT remains limited to prospect routes and data.
- Admin account updates are limited to role, approval and active state. Each change is audited with the acting administrator, target profile and changed fields in the same transaction.
- Administrators cannot change their own access or deactivate, unapprove or demote the last verified, approved and active administrator.
- Future module navigation points to intentional empty/coming-later states until those modules are approved and implemented.
