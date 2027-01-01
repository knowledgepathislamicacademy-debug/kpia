# Security and Privacy Baseline

## Authentication
Use Auth.js Credentials with JWT sessions, Argon2id password hashes, mandatory email verification, expiring one-time email tokens, database rate limits and Resend delivery. Authentication is separate from academy approval. See `docs/auth/` and ADR-003.

## Authorization
- Enforce identity, verification, account-active state, approval, role and resource ownership at each server data boundary.
- Deny by default. Proxy is only a coarse routing gate.
- Parents access only linked children; tutors only assigned learners/classes; students only their own records and enrolled class content.
- Public registration cannot grant ADMIN or TUTOR.

## Child/student data
- Collect only information needed for educational and operational purposes.
- Restrict access to guardians and assigned/authorised staff.
- Avoid exposing student names, progress, submissions or schedules publicly.
- Define retention and deletion rules.
- Review applicable Nigeria Data Protection Act requirements and obligations in other user jurisdictions before launch. Technical documentation is not legal advice.

## File security
- Store submissions/audio privately when an approved file feature is implemented.
- Validate file size, type and content; generate object keys server-side.
- Authorize before generating short-lived signed URLs; prevent public listing.
- No storage provider is currently approved or implemented. Evaluate Cloudflare R2 when an in-scope feature requires it.

## Payments
- Keep secret keys server-only; verify transaction status and webhook signatures server-side.
- Treat client redirects as informational; make webhook processing idempotent.
- Do not store card details. Audit manual payment status changes.

## Application security
- Validate untrusted input with runtime schemas.
- Protect against open redirects, CSRF, XSS and insecure direct object references.
- Use safe generic error messages and database-backed rate limits on abuse-prone auth flows.
- Keep secrets out of source control and logs; use HTTPS in production.
- Review dependency advisories and update packages deliberately.

## Auditability
Record actor, action, entity and timestamp for sensitive role, payment, attendance, tutor assignment and submission changes. Do not log secrets or unnecessary personal data.
