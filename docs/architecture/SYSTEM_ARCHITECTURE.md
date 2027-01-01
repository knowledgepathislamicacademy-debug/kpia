# System Architecture

## 1. Architecture style

Use a modular monolith. A single Next.js application and PostgreSQL database are divided into feature modules with explicit responsibilities. Do not split into microservices for the initial academy scale.

## 2. High-level responsibilities

| Layer | Responsibility |
|---|---|
| Next.js App Router | Public pages, authenticated app layouts, route handlers and server actions |
| UI components | Shared design system and feature-specific UI |
| Feature services | Business rules and use cases |
| Validation | Runtime schemas at input boundaries |
| Prisma | Typed database access and migrations |
| Supabase PostgreSQL | Relational application data and authentication records; database hosting only |
| Auth.js Credentials | Email/password authentication and JWT sessions |
| Argon2id + Resend | Password hashing and transactional verification/recovery emails |
| Resend | Transactional email delivery |
| Paystack | Online payment processing where enabled |
| Scheduled hosting function/cron | One daily reminder task, idempotently |

## 3. Suggested feature boundaries

- `auth`
- `users`
- `parents`
- `students`
- `tutors`
- `programmes`
- `registrations`
- `classes`
- `enrolments`
- `assignments`
- `submissions`
- `feedback`
- `schedules`
- `attendance`
- `payments`
- `notifications`
- `handover`
- `audit`

Do not create every folder immediately. Add a module when its milestone begins and when its responsibilities are clear.

## 4. Request flow

Browser → Next.js page/action/route handler → authentication and authorization → input validation → feature service → Prisma → PostgreSQL.

External callbacks/webhooks enter through dedicated route handlers, verify signatures/authenticity, validate payloads, apply idempotency and call feature services.

## 5. Security boundaries

- Authentication is not authorization.
- Server components/actions/route handlers must verify identity and permissions.
- Database queries must be scoped to the user's allowed records.
- Private files require ownership/role checks and short-lived signed URLs.
- Payment status comes from server-verified provider data, not the browser.
- Webhook handlers must be idempotent.
- Sensitive mutations should create audit events.

## 6. Scalability without premature complexity

Start with relational indexes, pagination, bounded queries, private object storage, scheduled jobs and clean module boundaries. Measure actual bottlenecks before adding caching, queues, realtime systems or separate services.
