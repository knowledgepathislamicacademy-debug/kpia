# Knowledge Path Islamic Academy — Engineering Instructions

This file is the root-level source of truth for AI coding agents (Codex and other assistants). Read it before inspecting or modifying the repository. More specific instructions may exist in nested `AGENTS.md` files; follow the most specific applicable instruction without contradicting this file.

## 1. Project identity and purpose

Knowledge Path Islamic Academy (KPIA) is an online Arabic and Islamic learning academy platform. It is a centralised management application for academy administrators, parents, students and tutors. It supports public programme discovery and registration alongside authenticated academic and administrative workflows.

Brand identity:
- Emerald green: `#0D6049`
- Muted gold: `#B0891B`
- Warm ivory: `#F8F6F0`
- Charcoal: `#25332D`
- English UI font: Plus Jakarta Sans
- Arabic UI font: Noto Sans Arabic
- Quranic/reading content: Noto Naskh Arabic where appropriate

## 2. Mandatory first step: understand the existing repository

Before changing code, installing packages, generating files or modifying configuration:
1. Read this file and all relevant nested agent instructions.
2. Read `README.md` and the relevant documents in `docs/`.
3. Inspect the actual repository structure, existing routes, components, styles, dependencies, environment conventions, database schema, migrations, tests and deployment configuration.
4. Reuse existing code and conventions where sound.
5. Identify conflicts, missing information and risks.
6. Present an implementation plan for material changes.
7. Do not overwrite or replace existing work merely to match a proposed example structure.

Never assume the project is a blank starter. The current repository already has a Next.js/TypeScript setup, `pnpm`, shadcn configuration, Prisma configuration and existing `src`, `public`, `prisma` and `docs` folders. Verify the actual contents rather than relying on this note or a screenshot.

## 3. Documentation-first engineering

Before implementing ANY functionality:
1. Read the relevant feature specification and architecture decisions.
2. Open the latest official documentation for every framework, SDK, API or provider involved.
3. Verify the API, package version, compatibility, deprecations, pricing/plan restrictions and security recommendations.
4. Prefer official documentation and changelogs over tutorials.
5. Record material technical decisions in `docs/architecture/decisions/`.
6. If documentation conflicts with this repository's existing architecture, explain the conflict and propose a safe resolution before coding.

Do not copy outdated examples or invent APIs. State the documentation date and versions checked in the implementation report.

## 4. External implementation must be explained

Some tasks cannot be completed by changing repository files. Examples include:
- Creating/configuring PostgreSQL hosting resources and credentials.
- Configuring Auth.js secrets, Resend domains/API keys and hosting environment variables.
- Verifying Resend sending domains and DNS records.
- Configuring Paystack keys, webhook URLs and dashboard settings.
- Configuring hosting domains, environment variables and deployment settings.
- Configuring Zoom/Google Meet links or external service accounts.

For every external task, provide a manual browser guide:
- Provider/dashboard and navigation path (labels may change).
- What must be created or changed.
- Exact value/record to copy and where to obtain it.
- Where to paste it.
- Whether it is secret.
- How to verify completion.
- Common errors and safe recovery steps.

Do not claim external configuration is complete unless it was actually performed and verified. Never ask the owner to paste secrets into chat.

## 5. Approved technology and architecture baseline

- Next.js App Router and TypeScript.
- Tailwind CSS.
- shadcn/ui using the selected Base UI component library; verify actual installed setup.
- Motion for animation where it improves UX.
- pnpm exclusively.
- Supabase PostgreSQL for persistence only; Supabase Auth, Supabase Storage and Supabase client SDKs are not part of the approved architecture.
- Prisma ORM for application database access and migrations, subject to the existing project's configured approach.
- Auth.js Credentials for email/password authentication; no social authentication providers.
- Do not add file storage until an approved feature requires it; evaluate Cloudflare R2 at that milestone.
- Resend for transactional email delivery.
- Paystack for approved online payment flows.
- Vercel or another commercially suitable hosting platform.
- Modular monolith; do not introduce microservices without an approved architectural decision.

The owner approved Auth.js Credentials, Supabase PostgreSQL hosting only, Prisma ORM, Argon2id password hashing and Resend API email. Supabase Auth and all social sign-in are excluded. Record material decisions in the current ADRs.

## 6. Package management

- Use `pnpm` for all package commands.
- Preserve `pnpm-lock.yaml`.
- Never introduce `package-lock.json` or `yarn.lock`.
- Inspect `package.json` before installing anything.
- Avoid duplicate libraries and unnecessary dependencies.
- Verify compatibility with the installed Next.js/React versions before adding/upgrading packages.
- Use the package manager and scripts already configured in the repository.

## 7. Security and privacy

- Treat all browser input as untrusted.
- Validate input at trusted server boundaries.
- Enforce authentication, role permissions and resource ownership on the server.
- Never rely on hidden UI controls as authorization.
- Never expose service-role keys, payment secret keys, SMTP credentials or other secrets to the browser.
- Do not store passwords, auth tokens or recovery tokens in Prisma.
- Verify Paystack transactions server-side; never trust a client success redirect.
- Verify webhook signatures according to current Paystack documentation and make webhook processing idempotent.
- Protect student and child information. Collect the minimum necessary data.
- Use private storage buckets and short-lived signed access for private submissions/feedback.
- Do not log passwords, tokens, payment secrets, full sensitive records or private file URLs.
- Use least privilege and deny access by default.

## 8. Architecture and code quality

- Build a modular monolith with feature-oriented boundaries.
- Keep route handlers/controllers thin.
- Put business rules in feature services/use cases.
- Centralise database access and avoid ad-hoc Prisma calls scattered across UI components.
- Keep shared UI separate from feature-specific UI.
- Use TypeScript types and runtime validation at external boundaries.
- Use transactions for multi-record operations that must remain consistent.
- Add database constraints and indexes for important invariants.
- Make scheduled jobs and webhook handlers idempotent.
- Avoid premature abstractions and generic frameworks that do not solve a current requirement.

## 9. UI and accessibility

- Preserve KPIA brand tokens and typography.
- Mobile-first responsive design.
- Support Arabic RTL layouts where Arabic content is displayed.
- Use semantic HTML, accessible labels, visible focus, keyboard navigation and adequate contrast.
- Provide loading, empty, error, success and disabled states.
- If the owner provides screenshots, inspect them before implementation.
- If no screenshots are provided, research current standard patterns and propose the UI structure before coding.
- Capture and inspect actual desktop and mobile screenshots. Never claim visual review without evidence.
- Animation must not block interaction or create accessibility problems.

## 10. Testing and staged deployment

The owner expects development and production validation at each stage:
1. Implement one approved milestone.
2. Run relevant unit/integration/E2E tests.
3. Run lint, typecheck and production build scripts that actually exist.
4. Capture and inspect local UI screenshots.
5. Deploy a preview/staging build.
6. Test the feature against preview services and configuration.
7. Report results and outstanding external setup.
8. Obtain approval before production promotion.
9. Run production smoke tests after release.

Do not push unfinished features directly to production. Review database migrations, backups and rollback implications before production changes. Confirm the hosting plan permits commercial use.

## 11. Cost discipline

This is a small growing academy. Prefer provider free tiers and simple managed services where they are suitable, but do not describe a free tier as unlimited or guaranteed production-grade.

Do not add Redis, Kafka, RabbitMQ, WebSockets, a dedicated queue, SMS, WhatsApp, push notifications or microservices for the initial notification system.

Approved notification baseline:
- One PostgreSQL/Prisma `Notification` table.
- In-app notifications.
- Important transactional emails through Resend.
- One daily idempotent scheduled job for reminders.

Re-check current plan limits, commercial-use terms and usage before launch. Document upgrade triggers based on measured usage.

## 12. Scope control

Do not silently expand scope. Implement only the approved module/milestone. If a requirement is ambiguous, list the assumption and ask one focused question when it blocks safe implementation.

Do not implement all modules in one large change. Follow `docs/operations/DEVELOPMENT_ROADMAP.md`.

## 13. Required completion report

For every milestone report:
- What was implemented.
- Files changed.
- Architecture decisions made.
- Official documentation checked (links, versions and date).
- External manual setup required/completed/verified.
- Security and authorization checks.
- Tests and command results.
- Screenshots captured and reviewed.
- Preview deployment URL/status.
- Known limitations and risks.
- Database migration/rollback considerations.
- Next milestone and approval required.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
