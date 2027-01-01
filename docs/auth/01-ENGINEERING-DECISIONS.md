# Authentication Engineering Decisions

- Auth.js Credentials is the only authentication method. Do not configure OAuth or social providers.
- Use JWT sessions because Auth.js Credentials does not persist users through its adapter. Prisma remains the application identity/profile store.
- Use a distinct `User` identity row and related `Profile`; keep academy relationships anchored to profiles.
- Hash passwords with Argon2id. Never store raw passwords.
- Require email verification before protected access. Registration does not imply account approval.
- Public signup accepts only PARENT or STUDENT and requires a phone/WhatsApp number. Never accept ADMIN or TUTOR from public input.
- Store approval state separately from email verification and account active/disabled state.
- Use cryptographically random one-time verification and recovery tokens; store token hashes only; consume atomically and enforce expiration.
- Use generic responses for duplicate registration, resend and recovery to avoid account enumeration.
- Send verification/recovery messages using the Resend API from server-only code. If delivery fails, keep the user unverified and permit a rate-limited resend.
- Use database-backed rate limits; no Redis or external queue.
- Add a database session version to invalidate JWT sessions after password changes. Resolve current user, role, active state, verification and approval from trusted server-side data at each protected boundary.
- Record minimal authentication audit events. Never log passwords, raw tokens, email values, raw IP addresses or session cookies.
- Use Supabase PostgreSQL for hosting only; transaction-pooled `DATABASE_URL` is for runtime; direct or session-pooled `DIRECT_URL` is for Prisma CLI/migrations (see ADR-004).
- Supabase provides PostgreSQL hosting only. Supabase Auth and all social-auth implementation, settings, dependencies and instructions are excluded.
- Preserve required phone input through UI, validation, action, Prisma transaction, email-pending state and tests.
