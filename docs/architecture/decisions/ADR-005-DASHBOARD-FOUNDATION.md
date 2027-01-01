# ADR-005: Shared role dashboard foundation

- Status: Accepted
- Date: 2026-12-14

## Context

Phase 3 requires initial dashboard experiences for ADMIN, TUTOR, PARENT, STUDENT and PROSPECT. The supplied dashboard ZIP provides a responsive admin shell pattern but its page is empty, its navigation/user data is static, its sign-out is a placeholder, and its Revenue section belongs to another product. The KPIA application already has Auth.js/Prisma session helpers, a protected portal route group, KPIA design tokens, Tailwind 4, `motion`, and Lucide icons.

## Decision

- Reuse the template's shell interactions: fixed sidebar, desktop collapse, responsive off-canvas navigation, animated collapsed flyouts and active-route treatment. Do not copy its Revenue page or navigation, placeholder identity, fake data or package manifest.
- Use one client-side shell and role-specific server layouts. Verified, active users may see a safe role overview while approval is pending; operational sections and data require approval at their own server boundary (see ADR-007).
- Keep initial dashboard data in authenticated Server Components through a server-only Prisma data layer; do not add internal API fetches or a client query cache for static summaries.
- Every role may access only its own verified overview while approval is pending. This preview is not access to operational features or other role workspaces.
- Use empty states for future modules. Only display existing database-backed relationships and counts.
- Add an `AdminAuditLog` table for administrator changes to profile role, approval status and account active state. Write the update and audit row in one serializable Prisma transaction. Prevent self-access changes and removal of the last verified, approved, active admin. Preserve all existing data and migration history.
- Reuse existing packages; add no dependencies.

## Alternatives considered

- Copy the dashboard template as a separate application: rejected because it would duplicate routing, identity, styles and dependencies, and would import unrelated Revenue UI.
- Add a client-side query cache for the landing pages: rejected because their current data is fetched once on the server and has no live interaction that warrants another state layer.
- Reuse `AuthAuditEvent` for administrator changes: rejected because it records authentication events against the actor only. The additive `AdminAuditLog` explicitly relates actor and target while preserving the existing auth event history.

## Migration and release safety

The local environment variable is labelled development but its Supabase project reference matches a project previously shown as Production. Do not apply this additive migration to that target. The migration is prepared for review and must be applied only after a separate development database is configured and verified by the owner.

## Approval

Implemented under the owner's Phase 3 authorization on 2026-12-14. No preview deployment or external dashboard configuration was performed.

## Official documentation checked 2026-12-14

The project uses Next.js 16.5.1, Auth.js `next-auth@5.0.0-beta.32`, Prisma 7.10.1, Tailwind CSS 4 and Motion 15.

- [Next.js authentication and data access layers](https://nextjs.org/docs/app/guides/authentication)
- [Next.js mutation and Server Action security](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Next.js loading UI](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
- [Next.js error handling](https://nextjs.org/docs/app/getting-started/error-handling)
- [Auth.js resource protection](https://authjs.dev/getting-started/session-management/protecting)
- [Prisma 7 transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)
- [Prisma 7 relation queries](https://www.prisma.io/docs/orm/v7/prisma-client/queries/relation-queries)
- [Motion for React hover gestures](https://motion.dev/docs/react-hover-animation)
- [Tailwind CSS transition and reduced-motion variants](https://tailwindcss.com/docs/transition-duration)
