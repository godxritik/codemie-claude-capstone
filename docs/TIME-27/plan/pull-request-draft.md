# TIME-27: Add subtle animation to the congratulations message

Branch: `feature/TIME-27-animate-congratulations-message` -> `develop` (PR to `main` only when the user asks).

## Summary
- Congratulations banner (shown when all of today's tasks are done) now animates in once: fade plus gentle slide/scale (~500 ms, ease-out), icon pop, and a single soft shimmer sweep.
- Scoped to the congrats notice via a `variant: 'congrats'` flag; other success and error notices are unchanged.
- Replays when the message is shown again (unique notice id used as React key).
- Honors `prefers-reduced-motion`: opacity-only fade, no movement, scale or shimmer.
- No new dependencies; only transform/opacity animated; no looping; no auto-dismiss.

## Changes
- `timetable-app/frontend/tailwind.config.js`: new keyframes/animations.
- `timetable-app/frontend/src/App.jsx`: `notifySuccess` options and notice id.
- `timetable-app/frontend/src/components/ScheduleView.jsx`: pass congrats variant.
- `timetable-app/frontend/src/components/ui/AlertBanner.jsx`: congrats rendering.
- Rebuilt `timetable-app/public` assets (if tracked).

## Test plan (manual)
- [ ] Complete last task: banner animates once
- [ ] Undo then re-complete: animation replays
- [ ] Other notices look and animate as before
- [ ] Reduced motion on: opacity-only; toggle at runtime applies on next display
- [ ] Screen reader announces via role="status"; dismiss button keyboard-operable
- [ ] Dismiss mid-animation and replacement: no errors
- [ ] Print preview hides banner
- [ ] `package.json` unchanged

Jira: TIME-27
