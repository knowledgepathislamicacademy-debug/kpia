# Authentication Security Requirements

- Use Auth.js Credentials and Argon2id. Never store raw passwords or include secrets in browser code.
- Validate all form and credential input with Zod on the server.
- Normalize email consistently and enforce database uniqueness.
- Verification/recovery tokens use a cryptographic RNG, sufficient entropy, SHA-256 storage, purpose separation, expiry, atomic single-use consumption and no token logging.
- GET must not consume email tokens; use an explicit user POST to prevent link scanners from consuming them.
- Generic registration-conflict, verification-resend and forgot-password responses prevent account enumeration.
- Apply atomic PostgreSQL-based rate limits to registration, credential attempts, verification resend, recovery requests and token submissions.
- Auth.js uses JWT sessions, HTTP-only cookies, Secure in production, SameSite defaults and CSRF protection. Keep secret values outside client bundles.
- Compare JWT session version with the current database value at protected server boundaries. Increment after credential changes.
- Email verification, account active status, academy approval, role and resource ownership are independent checks. Proxy alone is not authorization.
- Public registration can assign only Parent or Student. Trusted server operations manage approval and privileged roles.
- Auth audit logs exclude raw email, password, token, IP and cookie values.
- Resend delivery failures do not mark users verified and do not permanently strand pending users.
- Do not run destructive database operations on an unverified or production target.
