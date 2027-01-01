# Authentication Acceptance Criteria

- Registration requires name, unique email, phone/WhatsApp, Parent/Student role and matching policy-valid passwords.
- Required phone survives validation, persistence and profile retrieval.
- User/profile/token creation is transactional; duplicate email does not reveal account existence.
- Passwords are Argon2id hashes; verification and recovery records contain token hashes only.
- Verification and recovery require a user POST, expire and can succeed once only.
- Resend and recovery response copy is generic and database rate-limited.
- Delivery failures remain recoverable through resend; no account is marked verified automatically.
- Auth.js JWT cookies are HTTP-only, secure in production and CSRF-protected.
- Password reset increments session version; stale sessions are denied at the server boundary.
- Verification, active account, academy approval, role and ownership are checked independently.
- Public input cannot set tutor/admin privilege.
- Error, pending, cooldown, expired, invalid, success and disabled states are accessible and responsive.
