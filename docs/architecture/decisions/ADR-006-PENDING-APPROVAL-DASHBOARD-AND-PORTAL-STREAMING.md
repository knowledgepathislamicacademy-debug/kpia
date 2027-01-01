# ADR-006: Pending approval dashboard preview and portal streaming

- Status: Superseded by ADR-007
- Date: 2026-12-14

## Context

Two issues were reported after Phase 3: verified accounts were sent to a standalone pending-approval screen instead of seeing the role dashboard, and Next.js 16.5.1 reported uncached request-time session reads from `requireAuthenticatedSession()` in the portal layout while Cache Components and instant-navigation validation were enabled.

## Previous decision (superseded)

This version put a full-screen approval overlay over the dashboard and used only an outer portal Suspense boundary. The owner clarified that users should be able to use the main overview and receive a notice only when they attempt a restricted section. New implementation and corrected Suspense boundaries are specified in ADR-007.

## Security considerations

The previous full-screen gate was UX only; each protected server data function and mutation remained independently authorized. See ADR-007 for the current interaction and server access policy.

## Alternatives considered

- Keep the standalone approval screen: rejected because it hides the requested role overview.
- Remove approval checks and rely on blur: rejected because obscuring UI is not access control.
- Mark the whole portal layout `instant = false`: rejected because the existing safe loading skeleton can be shown under Suspense, which preserves streaming rather than making every portal navigation wait for the session check.

## Official documentation checked 2026-12-14

Installed Next.js version: 16.5.1. The matching local guide `node_modules/next/dist/docs/app/guides/authentication-with-cache-components.md` and local blocking-prerender guidance were reviewed. Official sources:

- [Authentication with Cache Components](https://nextjs.org/docs/app/guides/authentication-with-cache-components)
- [Next.js blocking prerender dynamic data](https://nextjs.org/docs/messages/blocking-prerender-dynamic)
- [Next.js loading UI and Suspense](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
- [Next.js route segment `instant`](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant)
- [Next.js authentication and authorization](https://nextjs.org/docs/app/guides/authentication)
