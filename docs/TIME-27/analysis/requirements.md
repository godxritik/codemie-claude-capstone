# Requirements - TIME-27 Add animation to congratulations message

Jira: TIME-27 (existing Story, updated in place; no Epic created). Labels: sdlc-pipeline, timetable-app. No sub-tasks: scope is small (AlertBanner, ScheduleView/App notice variant, tailwind config).

## User story
As a user who finishes all of today's tasks, I want the congratulations message to appear with a good-looking, subtle animation so that completing my day feels rewarding, without being distracting.

## Scope
In: animation of the congratulations banner only. Out: other notices, new dependencies, sound, looping effects, backend.

## Acceptance criteria
1. Entrance
   - Given I complete the last incomplete task for today, When the congratulations message appears, Then it animates in once (fade plus gentle slide/scale, about 400-600 ms, ease-out) instead of the plain 0.2s fade.
2. Celebratory accents
   - Given the congratulations message is shown, Then its icon plays a one-time subtle animation (e.g. pop/bounce) and optionally a single soft glow or shimmer sweep, all finite (no infinite loop).
3. Replay
   - Given the message was shown and I undo then re-complete the last task, When it appears again, Then the animation plays again.
4. Scoped
   - Given any other success or error notice, Then it looks and animates exactly as before.
5. Reduced motion
   - Given the OS/browser has prefers-reduced-motion: reduce, When the message appears, Then it shows with no movement/scale/shimmer (static, or at most an instant/opacity-only change) and the message is still fully visible. Toggling the setting at runtime takes effect on the next display.
6. Accessibility
   - Given a screen reader user, Then the message is still announced via role="status" with unchanged text; decorative elements are aria-hidden; the dismiss button stays keyboard-operable with its label; text contrast is not reduced; nothing flashes more than 3 times per second.
7. Performance and cleanliness
   - Given the animation runs, Then only transform/opacity are animated, no layout shift to content below beyond the banner's own entrance, and no new npm dependency.
8. Dismiss and print
   - Given the message is animating, When I dismiss it or it is replaced, Then it disappears without errors or stuck state; the banner remains hidden in print (`no-print`).

## Tasks (within the Story, no separate Jira issues)
- T1 Add keyframes/animations to `tailwind.config.js` (with `motion-reduce` variants).
- T2 Add a variant flag (e.g. `variant: 'congrats'`) to the notice from `notifySuccess` for the congrats case; render distinct styling/animation in `AlertBanner`, using `usePrefersReducedMotion` and a re-key for replay.
- T3 Manual verification (normal and reduced motion, screen reader, print); optionally add a component test if a test runner is introduced.

## Jira keys
- TIME-27 (Story, updated in place)
