Implemented TIME-26 “congratulations” message for the Day view.

- Added detection for the transition from “not all today tasks done” -> “all today tasks done” (excluding break entries) when the user checks a task as done.
- Shows a success banner message only when completing the last remaining incomplete task for the selected day; does not show on partial completions, on viewing/navigating, or when toggling break entries.
- Changes:
  - timetable-app/frontend/src/App.jsx: pass notifySuccess into ScheduleView; refreshEntries now returns fetched entries.
  - timetable-app/frontend/src/components/ScheduleView.jsx: added congrats eligibility logic and done-toggle handler that checks the transition and triggers the message.
  - timetable-app/frontend/src/components/EntryItem.jsx: added optional onToggleDone callback hook so ScheduleView can control done-toggle behavior.
  - timetable-app/test/time26.test.js: added server-side test to lock in the “remaining incomplete tasks reaches zero only after last task is marked done” rule.

Please review/approve so I can proceed (or adjust wording/UI placement if you want a different message style than the existing success banner).
