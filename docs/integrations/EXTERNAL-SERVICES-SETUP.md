# External Services and Manual Setup Register

Re-check current provider docs, dashboard labels, limits and commercial terms before launch. Never ask the owner to share secrets in chat.

## Supabase PostgreSQL
Approved for database hosting only. Auth.js handles identity; do not use Supabase Auth, Storage, or client SDKs. Owner tasks: provision separate development/preview/production databases or projects; set the transaction-pooled runtime URL and direct or session-pooled Prisma CLI URL; configure environment variables; verify backup/restore and project region. See `docs/auth/05-EXTERNAL-SETUP-GUIDE.md`.

Official docs: https://supabase.com/docs/guides/database/connecting-to-postgres, https://supabase.com/docs/guides/database/prisma

## Auth.js Credentials
Identity is managed by the application through Auth.js Credentials and Prisma. No external OAuth provider or callback dashboard configuration is required.

Official docs: https://authjs.dev/

## Resend
Used for transactional verification and recovery email. Owner tasks: verify academy sending domain and DNS, create a restricted API key, set sender identity, add `RESEND_API_KEY` and `AUTH_EMAIL_FROM` to secrets and verify delivery.

Official docs: https://resend.com/docs

## Paystack
Used for online payments in its approved milestone. Owner tasks: business account verification as required, test/live API keys, webhook URL/configuration and payment settings. Verify current signature and transaction documentation before implementation.

Official docs: https://paystack.com/docs/

## Hosting
Vercel is the planned host. Owner tasks: connect repository, set environment variables separately, configure domain/HTTPS and preview/production environments, and confirm commercial-use terms and plan limits.

Official docs: https://vercel.com/docs

## File storage
No storage provider is currently implemented or selected. If an approved feature requires private file/audio storage, evaluate Cloudflare R2 at that milestone.

## Zoom / Google Meet
Initial scope may store meeting URLs created by authorised staff. Automated meeting creation is not included unless separately approved and documented. This is unrelated to login; no Google identity/OAuth is implemented.
