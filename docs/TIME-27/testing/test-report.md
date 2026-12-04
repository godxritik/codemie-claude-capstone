# Test report - TIME-27 Animate congratulations message

Branch feature/TIME-27-animate-congratulations-message. App served on port 4127 with a temporary `DB_FILE` (OS temp dir); real data untouched.

## Results
| Suite | Pass | Fail | Raw output |
|---|---|---|---|
| `npm test` (timetable-app, backend) | 61 | 0 | results/npm-test.txt |
| Playwright e2e (Chromium) | 15 | 0 (final run) | results/playwright.txt, results/playwright.json |

Run history: the first Playwright runs had failures caused by test-code defects, not app defects, and were fixed in the tests: (a) `check()` asserts state synchronously but the checkbox is controlled and updates after an async fetch, so clicks plus a wait were used; (b) the contrast test hard-coded Tailwind's default emerald-200, but the app overrides the emerald palette (got rgb(220,235,235)), so the test now asserts the text inherits the card colour; (c) the generic-notice test used a non-working trigger and ambiguous label, replaced with the "Entry added." flow. No application defects found; no Bugs raised.

## Acceptance criteria coverage
| AC | Status | Evidence |
|---|---|---|
| 1 Entrance | PASS | computed animation-name congrats-in, duration 400-600 ms, iteration 1, cubic-bezier |
| 2 Accents | PASS | icon-pop and shimmer-sweep, iteration 1, aria-hidden |
| 3 Replay | PASS | undo+recheck, both with and without dismiss: new card element, wrapper persists, congrats-in running |
| 4 Scoped | PASS | "Entry added." notice uses fade-in, no shimmer; error notice role=alert, no congrats |
| 5 Reduced motion | PASS (emulated) | congrats-fade only, no shimmer, icon animation none, opacity 1; runtime toggle applies on next display |
| 6 Accessibility | PARTIAL | role=status, text unchanged, labelled dismiss works by keyboard, colour inherits tone: PASS. Screen reader announcement and flash visuals: NOT RUN (manual) |
| 7 Performance | PASS (partial) | keyframes within the banner only use opacity/transform. No-new-dependency taken from review (package.json unchanged); layout shift not measured |
| 8 Dismiss/print | PASS (emulated) | dismiss mid-animation, no console/page errors; hidden under emulated print media; `.no-print` on wrapper |

## Review minors
- m1: pre-existing; wrapper absent before first notice confirmed. Screen reader announcement NOT RUN.
- m2: now partly addressed by the new e2e suite (no component unit tests exist).
- m3: verified, switching reduced motion while visible swaps to congrats-fade without error; blink is expected.

## Not run
See manual checklist in test-cases.md. Reduced motion was browser-emulated, print was media-emulated, and only Chromium was used.

## Housekeeping
`tests/node_modules` and `tests/test-results` are untracked and should be git-ignored. Jira: see handback (comment posted; transition to "In Testing" unavailable, pending sync).
