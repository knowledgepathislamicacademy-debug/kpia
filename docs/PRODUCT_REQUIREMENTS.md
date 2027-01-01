# Product Requirements

## 1. Parent management and communication
- View current and past parents.
- Parent account can be associated with one or more student profiles where approved.
- Send important messages and notifications, including assignment notices and payment reminders.
- Maintain a useful record of relevant communication events without building a full chat product.

## 2. Student and tutor connection
- Associate each student with their assigned tutor(s) according to academy rules.
- Support reassignment with an auditable history.
- Enforce tutor access only to assigned learners/classes.

## 3. Tutor management and matching
- View tutor profiles and availability/skills where collected.
- Match tutors to new students.
- Record assignment/reassignment and handover information.
- Keep approval and employment status separate from authentication.

## 4. Payment management
- View payment status and payment history.
- Record manual/offline payments where the academy accepts them.
- Support approved Paystack online payment flows.
- Send overdue reminders through the approved notification mechanism.
- Verify transactions server-side and reconcile payment status safely.

## 5. Programmes and registration
- Publish programmes such as Ramadan Quran Mastery and holiday/term programmes.
- Each programme has its own details, eligibility, dates, capacity/status and registration form as applicable.
- Registration submissions must be validated and reviewable by authorised staff.
- Do not hardcode programme names into application logic.

## 6. Student onboarding and welcome guide
- Provide a guided onboarding experience after registration/acceptance.
- Explain platform navigation, class schedule, assignments and communication.
- Track completion where useful.
- Do not grant access to restricted academic resources until the required approval/enrolment conditions are met.

## 7. Automatic class placement
- Support rule-based placement into an appropriate cohort/class.
- Rules may consider programme, age/level, capacity, schedule and tutor availability where those fields are approved.
- Placement must be explainable, conflict-checked and overridable by authorised staff.
- Do not silently move an already enrolled student.

## 8. Assignments
- Dedicated assignment area.
- Assignments are associated with class/cohort and may have due dates, instructions and attachments.
- Students see only assignments for their active enrolments.

## 9. Assignment submissions
- Text submissions.
- File submissions.
- Voice/audio submissions.
- Submission timestamps and status.
- Resubmission/version history according to academy policy.
- Secure file storage and access control.

## 10. Tutor feedback
- Written feedback.
- Audio feedback.
- Feedback linked to a specific submission/version.
- Only authorised tutor(s) and staff can create feedback; relevant student/parent can view it according to policy.

## 11. Class schedule
- Schedule classes and sessions.
- Support external Zoom and Google Meet URLs.
- Display times in the user's local timezone while storing timestamps consistently.
- Links are visible only to authorised enrolled users.

## 12. Attendance
- Record attendance for a class session.
- Support attendance statuses agreed by the academy (e.g. present, absent, late, excused).
- Maintain who recorded/changed attendance and when.
- Prevent unrelated users from editing records.

## 13. Tutor handover records
- Record handover when tutor assignment changes.
- Include relevant learning progress, pending work and operational notes.
- Restrict access to authorised staff and relevant tutors.
- Preserve history rather than overwriting prior handovers.

## 14. Notifications — approved simple baseline
- One PostgreSQL/Prisma `Notification` table.
- In-app notification list and unread/read state.
- Important transactional emails through Resend.
- One daily idempotent scheduled job for reminders such as overdue payments and upcoming relevant deadlines.
- No Redis, Kafka/RabbitMQ, WebSockets, dedicated queue, SMS, WhatsApp, push notifications or full chat system in the initial scope.
- Email failures must be observable and retryable without creating duplicate reminders. Use simple persisted status/idempotency rather than introducing a queue service.

## 15. Non-functional requirements
- Responsive desktop/tablet/mobile UI.
- Accessibility and keyboard support.
- Arabic RTL readiness.
- Secure server-side authorization and private file access.
- Auditability for sensitive academic, payment and role changes.
- Maintainable modular code.
- Cost visibility and free-tier usage monitoring.
- Tested preview and production deployment at approved milestones.
