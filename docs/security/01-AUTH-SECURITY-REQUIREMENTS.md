# Authentication Security Requirements

Threats include account enumeration, credential stuffing, password/hash leakage, token replay, session theft, unverified access, privilege escalation, open redirects, recovery-token exposure, IDOR, email abuse and secret leakage.

- Auth.js Credentials and Zod are the only credential path. Argon2id hashes are persisted; raw passwords are never stored.
- Normalize unique email; validate passwords and phone on the server.
- Generate random verification/recovery tokens and persist only hashes. Enforce purpose, expiry and atomic one-use consumption. GET must not consume tokens.
- Use generic registration duplicate, resend and recovery responses. Apply database-backed limits before expensive hashing/email sends.
- Resend errors do not mark email verified. Pending users can safely request another link.
- JWT session cookie is HTTP-only, Secure in production, SameSite and protected by Auth.js CSRF checks. Keep `AUTH_SECRET` server-only.
- Compare session version against the current database record and increment it after password reset/change.
- Every protected action/handler/query validates user, verified email, active state, approval, role and ownership. Never trust a client-supplied user/profile ID.
- Parent/student registration cannot assign ADMIN/TUTOR. Role, approval and verification are separate fields.
- Audit events contain minimal non-sensitive values. Never log passwords, token hashes/raw tokens, cookies, email addresses or raw IPs.
- Protect student/child data, define retention and review applicable privacy obligations before launch.
