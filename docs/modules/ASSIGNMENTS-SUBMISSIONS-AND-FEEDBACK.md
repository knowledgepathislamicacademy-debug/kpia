# Assignments, Submissions and Tutor Feedback

## Assignments
- Assignment belongs to a class/cohort or explicitly selected learner group.
- Include title, instructions, open date, due date, status and optional attachment.
- Students see only assignments for active enrolments.
- Tutors manage assignments only for assigned classes if permitted.

## Submission types
- Text.
- File upload.
- Voice/audio recording or uploaded audio file.

## Submission lifecycle
- Draft where needed.
- Submitted.
- Returned for revision (if used).
- Resubmitted/versioned.
- Reviewed/completed.

Confirm exact status vocabulary and late-submission rules with the academy before implementation.

## File/audio handling
- A private managed object-storage provider selected and documented when this feature is approved.
- Upload through authorised server-mediated or securely scoped upload flow.
- Validate size, allowed content types and ownership.
- Store metadata and object key in database, not public permanent URLs.
- Use short-lived signed URLs after authorization.
- Consider browser audio recording support and fallback file upload; test target browsers/devices.

## Feedback
- Written feedback.
- Audio feedback.
- Feedback references the specific submission/version.
- Tutor can respond only to assigned student/class submissions.
- Parent/student visibility follows academy policy.
- Preserve feedback history rather than overwriting important review records.

## Acceptance criteria
- Unauthorised users cannot view or download private submissions.
- Upload validation and limits are enforced.
- Submission history is preserved according to policy.
- Feedback is attached to the correct version.
- Mobile audio recording/upload is tested.
