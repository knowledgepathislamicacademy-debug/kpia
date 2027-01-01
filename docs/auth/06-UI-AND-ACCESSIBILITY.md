# Authentication UI and Accessibility

Reuse the KPIA auth shell, brand tokens, AppButton and existing form patterns. Keep the required phone/WhatsApp input in both Parent and Student registration and show inline validation for it.

Required screens: Parent registration; Student registration; login; check-your-email; verification success; verification invalid/expired/reused; resend verification and cooldown; forgot password; reset password; reset success; pending academy approval.

Every screen needs loading, validation, provider/network error, success and disabled states. Use semantic forms, associated labels, visible keyboard focus, `role=alert` for errors, status announcements for success, mobile-first single-column fields and adequate contrast. Do not display raw provider errors or account-existence details.

Preserve Plus Jakarta Sans, emerald/gold/ivory brand styling and existing responsive split layout where useful. Capture actual desktop and mobile screenshots after local configuration; do not claim visual review without inspection.
