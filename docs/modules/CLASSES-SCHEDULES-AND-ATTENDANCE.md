# Classes, Schedules and Attendance

## Class/cohort
- Classes are associated with programme/cohort and approved tutor assignment.
- Enrolments determine which students belong to a class.
- Capacity and schedule conflicts should be checked.
- Placement decisions must be explainable and admin-overridable.

## Automatic placement
Potential rules include programme, learning level, age band where appropriate, available class capacity, tutor availability and schedule compatibility. The academy must confirm exact rules before automation. If no safe match exists, place the registration in a review queue rather than forcing placement.

## Sessions and schedules
- Store canonical timestamps consistently (UTC recommended).
- Display in the user's selected/local timezone.
- Store meeting provider and meeting URL securely.
- Only enrolled students, linked parents as permitted, assigned tutors and authorised staff can view meeting links.
- Zoom/Google Meet meeting creation automation is not assumed; initial implementation may store externally created links.

## Attendance
- One attendance record per student per session unless the academy approves another model.
- Status options initially: present, absent, late, excused (confirm before implementation).
- Record who marked or amended attendance and when.
- Tutors can mark only assigned sessions.
- Admin can review/correct with audit history.

## Acceptance criteria
- No class placement into a full or conflicting class without authorised override.
- Schedule links are access-controlled.
- Attendance is unique, auditable and permission-checked.
