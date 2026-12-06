# Test report - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 6 - Testing |
| Author | tester |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/testing/test-cases.md`; `docs/TIME-30/testing/results/npm-test.txt`; `docs/TIME-30/testing/results/playwright.txt`; `docs/TIME-30/testing/results/playwright.json`; `docs/TIME-30/development/dev-notes.md` (iteration 2); `docs/TIME-30/review/code-review.md` (iteration 2); commands in Environment |
| Jira | Synced (TIME-30) |

## Result

PASS

This is the iteration-2 run (re-test after the AC8 contrast fixes). Iteration 1 was FAIL (E2E 40 passed / 4 failed: TC-16, TC-17, TC-18, TC-19; Bugs TIME-31 to TIME-34).

- Unit (`npm test`, `timetable-app/`): Total 81 / Passed 81 / Failed 0 / Skipped 0.
- E2E (Playwright, all specs): Total 44 / Passed 44 / Failed 0 / Skipped 0 (JSON: expected 44, unexpected 0, flaky 0, skipped 0). Of these, `theme-toggle.spec.js`: Total 27 / Passed 27 / Failed 0 / Skipped 0; the other 17 tests are the existing `congrats.spec.js` and `cursor-glow.spec.js` (all passed).
- Test cases: 22 automated TC (TC-1 to TC-22): 22 PASS, 0 FAIL; 2 manual TC (TC-23, TC-24) SKIPPED (not executed).
- AC1 to AC10 all pass on the automated cases. AC5 and AC8 also list a manual case that was not executed (see Limitations).
- No failure occurred, so no re-run was needed; nothing was flaky. The developer's claim of 44/44 was independently reproduced.
- All existing test assertions are unchanged; no test case was added, because TC-17 (Break chip on the row tint) and TC-19 (pressed toggle label, dark and light) already cover the iteration-2 changes.

## Environment

- Node v26.13.0; Playwright 1.65.1; browser Chromium only (`workers: 1`).
- Branch `feature/TIME-30-theme-toggle` at `5cf4a63` (`public/` rebuilt in that commit: `index-Cv9quBM9.css`, `index-Bvk6qXcK.js`); `timetable-app/` working tree clean.
- Port 4127; app started by the Playwright `webServer` with a temporary DB (`os.tmpdir()/time30-e2e-<timestamp>.db`); real data in `timetable-app/data/` untouched.
- `tests/playwright.config.js` unchanged in this iteration (JSON reporter path and DB name already TIME-30).

```bash
cd timetable-app && npm test
cd tests && npx playwright test
```

## Results by test case

| TC | Result | Evidence | Story | AC |
| --- | --- | --- | --- | --- |
| TC-1 | PASS | playwright.txt "ok 18 ... TC-1" | TIME-30 | AC1 |
| TC-2 | PASS | ok 19 ... TC-2 | TIME-30 | AC2 |
| TC-3 | PASS | ok 20 ... TC-3 | TIME-30 | AC3 |
| TC-4 | PASS | ok 21 ... TC-4 | TIME-30 | AC4 |
| TC-5 | PASS | ok 22 ... TC-5 | TIME-30 | AC5 |
| TC-6 | PASS | ok 23 ... TC-6 | TIME-30 | AC6 |
| TC-7 | PASS | ok 24 ... TC-7 | TIME-30 | AC6 |
| TC-8 | PASS | ok 28 ... TC-8 | TIME-30 | AC6 |
| TC-9 | PASS | ok 25 ... TC-9 | TIME-30 | AC7 |
| TC-10 | PASS | ok 29 ... TC-10 | TIME-30 | AC7 |
| TC-11 | PASS | ok 30 ... TC-11 | TIME-30 | AC7 |
| TC-12 | PASS | ok 26 ... TC-12 | TIME-30 | AC7 |
| TC-13 | PASS | ok 27 ... TC-13 | TIME-30 | AC7 |
| TC-14 | PASS | ok 31 and 36 ... TC-14 (dark, light) | TIME-30 | AC8 |
| TC-15 | PASS | ok 32 and 37 ... TC-15 (dark, light) | TIME-30 | AC8 |
| TC-16 | PASS | ok 41 ... TC-16 (was FAIL 3.63:1 in iteration 1) | TIME-30 | AC8 |
| TC-17 | PASS | ok 42 ... TC-17 (was FAIL, Break chip 4.31:1 in iteration 1) | TIME-30 | AC8 |
| TC-18 | PASS | ok 43 ... TC-18 (was FAIL 4.21:1 in iteration 1) | TIME-30 | AC8 |
| TC-19 | PASS | ok 33 (dark) and 38 (light) ... TC-19 (dark was FAIL 2.56:1 in iteration 1) | TIME-30 | AC8 |
| TC-20 | PASS | ok 44 ... TC-20 | TIME-30 | AC9 |
| TC-21 | PASS | ok 34 and 39 ... TC-21 (dark, light) | TIME-30 | AC10 |
| TC-22 | PASS | ok 35 and 40 ... TC-22 (dark, light) | TIME-30 | AC10 |
| TC-23 | SKIPPED | Manual case, not executed (no visual session) | TIME-30 | AC8 |
| TC-24 | SKIPPED | Manual case, not executed (no screen reader) | TIME-30 | AC5 |

## Failures

None. All 44 e2e tests and all 81 unit tests passed in this run.

## AC coverage

| Story | AC | Covered by | Result |
| --- | --- | --- | --- |
| TIME-30 | AC1 | TC-1 | PASS |
| TIME-30 | AC2 | TC-2 | PASS |
| TIME-30 | AC3 | TC-3 | PASS |
| TIME-30 | AC4 | TC-4 | PASS |
| TIME-30 | AC5 | TC-5 (automated), TC-24 (manual, not executed) | PASS |
| TIME-30 | AC6 | TC-6, TC-7, TC-8 | PASS |
| TIME-30 | AC7 | TC-9, TC-10, TC-11, TC-12, TC-13 | PASS |
| TIME-30 | AC8 | TC-14, TC-15, TC-16, TC-17, TC-18, TC-19 (TC-23 manual, not executed) | PASS |
| TIME-30 | AC9 | TC-20 | PASS |
| TIME-30 | AC10 | TC-21, TC-22 | PASS |

## Bugs filed

No new bugs in iteration 2. The iteration-1 bugs were retested; all four are verified fixed on this branch (workflow transitions are left to the human):

| Bug | Story | Severity | Summary |
| --- | --- | --- | --- |
| TIME-31 | TIME-30 | medium | Light theme Work chip contrast 3.63:1. Retest: TC-16 PASS (fix `0da560b`). Verified fixed |
| TIME-32 | TIME-30 | low | Light theme Break chip contrast 4.31:1. Retest: TC-17 PASS (fix `dc4202f`). Verified fixed |
| TIME-33 | TIME-30 | low | Light theme "Day Planner" eyebrow contrast 4.21:1. Retest: TC-18 PASS (fix `285ea15`). Verified fixed |
| TIME-34 | TIME-30 | medium | Dark theme toggle label contrast 2.56:1. Retest: TC-19 PASS in dark and light (fix `391df43`). Verified fixed |

## Raw output

- `docs/TIME-30/testing/results/npm-test.txt` (iteration 2)
- `docs/TIME-30/testing/results/playwright.txt` (iteration 2)
- `docs/TIME-30/testing/results/playwright.json` (iteration 2)
- `docs/TIME-30/testing/results/playwright-rerun.txt` is the iteration-1 second run (4 failed, 1 passed); kept as historical evidence of the failures, not part of this run.

## Limitations

- Chromium only. Firefox and Safari (human decision: current Chromium, Firefox, Safari) were not run, so NFR-5 is not verified for them.
- No real screen reader: AC5 name and state are verified through `aria-pressed` and the accessible name only (TC-24 not executed).
- No visual review: glass surfaces (DP-1), cursor glow `multiply` and native date picker and select popups were not checked by eye (TC-23 not executed). The AC8 PASS covers computed-style contrast only.
- Contrast is computed from computed styles by compositing ancestor background colours; backdrop blur and images are ignored, so values can differ slightly from a pixel measurement.
- AC9: TC-20 checks that no CSS transition starts during the switch with reduced motion; it passed in Chromium.
- TC-10 simulates "no OS preference" by patching `matchMedia`, because Chromium reports `prefers-color-scheme: light` for no-preference.
- TC-14, TC-15, TC-19, TC-21 and TC-22 run once per theme, so Playwright counts 27 tests for 22 TC.
- The pre-existing pattern `bg-brand-500 text-white` on other controls (active view tabs, primary button; DP-2, DP-4 in dev-notes) is outside the TC-15 and TC-19 selectors and was not measured by this suite.
- Jira: TIME-30 is not transitioned by the tester; the human decides.

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Who runs TC-23 and TC-24 and on which Firefox and Safari builds? | Product owner / tester | AC5, AC8 manual coverage; NFR-5. |
| Q-2 | Should the pre-existing white-on-brand-500 labels on active view tabs and the primary button (DP-4) be measured and fixed under AC8? | Product owner (Ritik Gaur) | Possible AC8 gap outside the current automated selectors. |
