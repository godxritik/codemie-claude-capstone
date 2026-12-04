# Test cases - TIME-27

Feature file: `tests/features/TIME-27-congrats-animation.feature` (tag @TIME-27). Automation: `tests/e2e/congrats.spec.js` (Playwright, Chromium).

| AC / item | Gherkin scenario | Playwright test |
|---|---|---|
| AC1 | Entrance animation plays once | AC1 entrance |
| AC2 | Celebratory accents are finite | AC2 accents |
| AC3 | Replays after undo and re-complete | AC3 replay after dismiss; AC3 replay without dismiss |
| AC4 | Error notice unchanged; generic success unchanged | AC4 scoped (Entry added.); AC4 error notice |
| AC5 | Reduced motion static; runtime toggle | AC5 reduced motion; AC5 runtime toggle |
| AC6 | Accessibility preserved | AC6 a11y; AC6 contrast |
| AC7 | Only compositor properties | AC7 keyframes |
| AC8 | Dismiss during animation, print | AC8 dismiss + print |
| negative | No congrats while a task incomplete | negative |
| m3 | Reduced motion toggled while visible | m3 |
| m1 | Live region absent before first notice | m1 (automated part only) |

## Manual checklist (NOT RUN, cannot be automated here)
- Visual feel and timing, no distraction; shimmer subtlety; backdrop-blur during transform (AC1, AC2, AC7).
- Screen reader announcement of the banner on first insert (NVDA/VoiceOver) (AC6, m1).
- Real print preview shows no banner (AC8; only `emulateMedia print` was checked).
- Frame-rate/flash visual check (AC6 flash limit; reasoned from single sweep only).
- Real OS-level toggle of reduced motion (only browser emulation was used).
