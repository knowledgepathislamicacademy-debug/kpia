# Payments and Reconciliation

## Scope
- Payment status overview.
- Payment history.
- Manual/offline payment recording where accepted by academy.
- Paystack online payment integration where enabled.
- Receipts/reference records.
- Overdue payment reminders through the approved notification system.

## Important separation
A programme registration, invoice/amount due, payment attempt and confirmed settlement are different business states. Do not collapse them into one boolean.

## Paystack flow
1. Authenticated/authorised user requests payment for an eligible obligation.
2. Server creates a payment intent/initialisation request using secret credentials server-side.
3. Browser is redirected or presented with the provider checkout according to current Paystack docs.
4. Browser returns to the application.
5. Server verifies transaction reference/status with Paystack and/or processes a verified webhook.
6. Payment is marked successful only after trusted server-side verification.
7. Idempotency prevents duplicate settlement records.
8. Reconciliation handles delayed, duplicate or out-of-order provider events.

## Manual payments
- Record amount, currency, date, method/reference and staff actor.
- Require authorised staff action.
- Preserve audit history for corrections/refunds/status changes.
- Do not mark a payment paid based only on parent browser input.

## Security
- Secret key server-only.
- Verify webhook signature according to current official documentation.
- Never trust a success redirect alone.
- Do not store card details.
- Keep transaction references unique and idempotent.
- Avoid logging sensitive payment payloads.

## External setup
Owner must configure Paystack business account, test/live keys, webhook URL and dashboard settings. Codex must provide exact browser steps and explain test/live environment separation.

## Acceptance criteria
- Payment state changes only after trusted verification or authorised manual recording.
- Duplicate webhook cannot double-credit.
- Failed/pending/abandoned transactions are represented accurately.
- Payment access is restricted to linked parents and authorised staff.
