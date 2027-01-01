# ADR-007: Role dashboard overview and approval-gated sections

- Status: Accepted
- Date: 2026-12-14
- Supersedes: ADR-006

## Context

The first approval UI blurred and disabled the entire dashboard for pending users. The owner clarified that verified users should be able to view their own main dashboard and only receive an access message when they attempt an approval-gated page or core feature. Screenshots also showed Next.js 16.5.1 reporting uncached session/Prisma reads during role-dashboard navigation.

The project uses Cache Components and partial prefetching. Request-bound Auth.js session reads and user-scoped database queries cannot be placed in a shared static cache. Next.js guidance calls for session-dependent UI and uncached data to stream behind Suspense boundaries close to the read.

## Decision

- A verified, active user can reach their own role dashboard overview regardless of academy approval state.
- The overview uses only safe data scoped to the signed-in role/profile. Until approval, pending and rejected profiles return empty summary collections; an unapproved ADMIN cannot see academy account totals, accounts, or audit events.
- Navigation marks non-overview sections as approval-gated. Selecting one opens an accessible dialog over a lightly blurred dashboard, explains why access is restricted, and leaves the user on the overview.
- A direct URL to a gated section is checked on the server. If approval is missing, the request redirects to the user's role overview with a short-lived `access=approval-required` UI marker and bounded area label. The client bridge opens the same dialog and removes those query parameters. The marker contains no identity, session, or authorization data.
- Every feature page, server data function, route handler, and server action continues to enforce identity, email verification, active state, role, approval, and resource ownership as relevant. Hiding or intercepting links is never the authorization boundary.
- Unapproved users cannot enter another role's workspace. Public signup remains unable to assign ADMIN or TUTOR.
- Session reads in role layouts are rendered inside a Suspense boundary. Each dashboard's uncached server data, protected section page, and admin list/audit read is also placed beneath a local content Suspense boundary with a dashboard skeleton. No per-user session or profile data is stored in a shared cache.
- The route-group portal layout no longer duplicates the session read; Auth.js Proxy remains the coarse unauthenticated redirect, and every actual page/data/action performs its own server-side checks.

## Security and UX behavior

`PENDING` users see an approval-pending explanation; `REJECTED` users see a contact-the-academy explanation. Dialog background blur is cosmetic and only appears after an attempted restricted navigation. Users can dismiss the dialog and continue using the overview. A direct request follows the same message path as a sidebar click.

## Alternatives considered

- Blur and inert the complete dashboard until approval: rejected because it prevents access to the requested overview.
- Depend on disabled/hidden navigation for security: rejected because users can request a route directly.
- Set the entire portal segment to `instant = false`: rejected because local Suspense boundaries let Next stream meaningful loading UI while retaining instant-navigation validation.
- Cache session-derived data globally: rejected because it risks cross-user data leakage and conflicts with request-bound session reads.

## Official documentation checked 2026-12-14

Installed Next.js version: 16.5.1. Reviewed the matching local guides under `node_modules/next/dist/docs/app/` and the official documentation:

- [Authentication with Cache Components](https://nextjs.org/docs/app/guides/authentication-with-cache-components)
- [Uncached data during prerender/navigation](https://nextjs.org/docs/messages/blocking-prerender-dynamic)
- [Loading UI and Suspense boundaries](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
- [useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params)
- [Next.js authentication and authorization](https://nextjs.org/docs/app/guides/authentication)
