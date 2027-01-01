# Notifications and Communication — Approved Simple Architecture

## Decision
Use a simple hybrid notification system:
1. One PostgreSQL/Prisma `Notification` table.
2. In-app notification centre.
3. Important transactional emails through Resend.
4. One daily idempotent scheduled job for reminders.

## Explicit exclusions for initial scope
- Redis.
- Kafka/RabbitMQ.
- Dedicated message queue.
- WebSockets/realtime notification infrastructure.
- SMS.
- WhatsApp notifications.
- Web push/mobile push.
- Full chat or messaging product.

## In-app notifications
A notification should minimally track:
- Recipient user/profile.
- Type/category.
- Title and concise body.
- Related entity reference where useful.
- Created timestamp.
- Read timestamp or read state.
- Idempotency/deduplication reference for generated reminders.

Do not store unnecessary sensitive student/payment information in notification text. Link to an authorised page that rechecks permissions.

## Email
Use Resend for important transactional events, not every minor UI event. Authentication emails are sent through the same Resend API integration with dedicated templates and token handling.

Examples of potentially important email:
- Programme registration acknowledgement/status.
- Assignment notification.
- Important class/schedule change.
- Payment reminder or receipt.
- Important tutor/academy update.

The academy must approve which events warrant email to avoid excessive messages and free-tier consumption.

## Daily reminder job
- One scheduled daily job.
- Select eligible overdue payment reminders and other approved due reminders.
- Persist reminder/idempotency state so reruns do not send duplicates.
- Respect timezone and reminder policy.
- Avoid sending repeated reminders every day unless the academy explicitly approves a cadence.
- Log counts and failures without logging sensitive content.
- Use provider retry/status handling without adding a dedicated queue.

## Acceptance criteria
- In-app notification is permission-scoped.
- Read/unread state persists.
- Email delivery outcome can be observed.
- Daily job is idempotent.
- Re-running job does not duplicate a reminder.
- Provider limits and free-tier usage are monitored.
