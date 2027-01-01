# Authentication Flows

## Registration

1. Parent or Student submits full name, normalized email, required phone/WhatsApp, role selection, password and confirmation.
2. Zod validates again on the server; only `PARENT` or `STUDENT` is accepted.
3. Hash password with Argon2id; transactionally create User, Profile (approval pending), verification token hash and audit event.
4. Send a verification link via Resend. Show the check-your-email state without claiming delivery when provider status is unknown.
5. Duplicate email receives a generic response. Resend delivery failure leaves the account recoverable through the rate-limited resend flow.

## Email verification

The link opens a no-store, no-referrer confirmation page. GET must not consume the token because email scanners may prefetch links. A user-initiated POST validates purpose, hash and expiry and atomically consumes the token once before marking the email verified. Invalid, expired and reused tokens show safe retry guidance. Verified users proceed to login; academy approval remains separate.

## Login/logout

Auth.js Credentials validates with Zod and verifies Argon2id. Invalid credentials use a generic message; unverified accounts cannot establish an application session. Redirects are local-path allow-listed. Auth.js signOut clears the cookie. Database session-version validation rejects sessions invalidated by password changes.

## Verification resend

Return the same message for known and unknown addresses. For pending accounts, issue a replacement token and invalidate outstanding verification tokens in a transaction, then send through Resend. Enforce a short cooldown and hourly/IP limits.

## Password recovery

Forgot-password response is identical for existing/unknown addresses. For an eligible verified user, create a hashed, expiring recovery token and send a link. Reset GET only displays state; the user POST submits token and new password. Atomically consume the recovery token, set a new Argon2id hash, increment session version and invalidate outstanding recovery tokens. Expired, invalid and reused links are handled safely.

## Approval and role access

Email verification proves control of the address; it does not approve academy access. A verified, active account may sign in and use its role dashboard overview while approval is pending. Pending accounts receive only safe empty overview data. Other dashboard sections and core features show an approval-required message; direct URL access is redirected back to that role's overview with the same message. Rejected accounts see a contact-the-academy message. Navigation is not authorization: protected academy feature routes, data functions and actions independently check user, verification, active state, approved status, role and ownership at the server boundary. No public role mutation can assign TUTOR or ADMIN.

With Next.js Cache Components, role layout session checks and asynchronous page data are placed inside local Suspense boundaries with KPIA dashboard skeletons. Session and user-specific data are not put in shared caches. See ADR-007 for the implementation decision.
