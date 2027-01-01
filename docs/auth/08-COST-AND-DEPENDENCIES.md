# Authentication Cost and Dependency Summary

- Auth.js Credentials/JWT has no separate identity-provider seat charge; the app owns credential security and abuse controls.
- Supabase plan quotas and backup/recovery entitlements must be checked before launch; never assume a free tier is unlimited or production-grade.
- Resend usage and sending quotas depend on current plan and verified domain. Check dashboard limits before enabling public registration.
- Argon2id and PostgreSQL rate limiting use existing application compute/database. Tune password hashing against Vercel runtime and user latency; do not weaken the hash policy without security review.
- Avoid Redis, queues, paid auth products and unneeded storage. Reassess only from measured use or approved scope changes.
