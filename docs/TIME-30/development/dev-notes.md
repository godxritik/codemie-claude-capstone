# Development notes - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 4 - Development |
| Author | developer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/plan/implementation-plan.md`; `docs/TIME-30/design/low-level-design.md`; human decisions Q-1 to Q-11 recorded in `approvals.json` design comment (from the prompt); `timetable-app/frontend/`; commands `npm test`, `npm run build`; WCAG 2.1 contrast computed with a local script |
| Jira | Synced (TIME-30) |

## Summary

- Branch `feature/TIME-30-theme-toggle`, cut from `develop` (7eae5aa); not pushed.
- 14 commits: nine for WI-1 to WI-9 (iteration 1) and five for WI-12 to WI-16 (iteration 2, AC8 contrast rework). WI-10 (tester) and WI-11 (documenter) are not part of this phase.
- Test result: `npm test` in `timetable-app/`: 81 pass, 0 fail, 0 skipped (8 new tests in `test/theme.test.js`); Playwright (all specs) 44 pass, 0 fail after iteration 2.
- Iteration 2 (human feedback: testing FAIL on AC8 contrast, TIME-31 to TIME-34): only the four contrast fixes were made; CR-3 to CR-6 are untouched.
- Human decisions applied: `DEFAULT_THEME` = `dark`, `PERSIST_THEME` = `true` (key `timetable-theme`, written only on user click), `FOLLOW_OS_ON_FIRST_VISIT` = `true` (no live OS follow), pre-paint inline script in `index.html`, print always light, toggle with Moon/Sun icon plus text `Dark theme` after the view tabs, blobs and cursor glow kept in both themes.
- Light-theme orange accent values were derived by the developer and need human review (see Known limitations for ratios and values).
- Commit order note: WI-3 (`469ad61`) was committed after WI-2 (`82ff1df`) content was written but WI-2 contains a test that reads `index.html`; the WI-2 commit alone therefore has one failing test (`index.html pre-paint script matches lib/theme.js constants`) until WI-3. The branch head is green.

## Work items

| WI | Story | Status (Done/Partial/Not done) | Files changed | Commit hash | Tests added |
| --- | --- | --- | --- | --- | --- |
| WI-1 | TIME-30 | Done | `timetable-app/frontend/src/lib/theme.js` (new) | `3568ae1` | Covered by WI-2 |
| WI-2 | TIME-30 | Done | `timetable-app/test/theme.test.js` (new) | `82ff1df` | 8 tests: `isTheme`, decided defaults, `nextTheme`, `resolveTheme`, storage read/write, storage failure, `applyTheme`, pre-paint constants sync |
| WI-3 | TIME-30 | Done | `timetable-app/frontend/index.html` | `469ad61` | Sync test in `theme.test.js` |
| WI-4 | TIME-30 | Done | `timetable-app/frontend/tailwind.config.js`, `timetable-app/frontend/src/index.css` | `c16acc2` | None (visual; for e2e in WI-10) |
| WI-5 | TIME-30 | Done | `timetable-app/frontend/src/index.css` | `7ab6934` | None (visual; for e2e in WI-10) |
| WI-6 | TIME-30 | Done | `timetable-app/frontend/src/components/ThemeToggle.jsx` (new), `timetable-app/frontend/src/App.jsx` | `0a6460b` | None (e2e in WI-10) |
| WI-7 | TIME-30 | Done | `timetable-app/frontend/src/App.jsx`, `components/AddEntryForm.jsx`, `components/EntryItem.jsx`, `components/GeneratorPanel.jsx`, `components/ScheduleView.jsx`, `components/TaskRow.jsx` (removed `[color-scheme:dark]`) | `e19d6d0` | None |
| WI-8 | TIME-30 | Done | `timetable-app/frontend/src/index.css` | `bfcf038` | None (e2e/manual in WI-10) |
| WI-9 | TIME-30 | Done | `timetable-app/public/index.html`, `public/assets/index-Ba5gk_Hw.css`, `public/assets/index-4xW03pGj.js`; removed `index-DCzoLOFO.css`, `index-Dble_eN9.js` | `0485a52` | None |
| WI-12 | TIME-31 | Done | `timetable-app/frontend/src/index.css` (`--tt-sky-300` light `76 116 122` to `58 90 96`, light and print blocks) | `0da560b` | None (TC-16 in tests/ passes) |
| WI-13 | TIME-32 | Done | `timetable-app/frontend/src/index.css` (`--tt-amber-300` light `160 70 0` to `140 60 0`, light and print blocks) | `dc4202f` | None (TC-17 passes) |
| WI-14 | TIME-33 | Done | `timetable-app/frontend/src/App.jsx` (`text-brand-300/80` to `text-brand-300` on Day Planner) | `285ea15` | None (TC-18 passes) |
| WI-15 | TIME-34 | Done | `timetable-app/frontend/src/components/ThemeToggle.jsx` (pressed label `text-white` to `text-[#1c2127]`) | `391df43` | None (TC-19 passes in both themes) |
| WI-16 | TIME-30 | Done | `timetable-app/public/index.html`, `public/assets/index-Cv9quBM9.css`, `public/assets/index-Bvk6qXcK.js`; removed `index-Ba5gk_Hw.css`, `index-4xW03pGj.js` | `5cf4a63` | None |

## Deviations from design

| Design section | Deviation | Reason |
| --- | --- | --- |
| 4.4 (light variables) | Q-10 values filled in: `--tt-rose-200` `150 40 10`, `--tt-rose-300` `170 50 15`, `--tt-amber-200` `140 60 0`, `--tt-amber-300` `160 70 0`, `--tt-pink-300` `165 55 30` | Design left them `TBD (Q-10)`; the human asked the developer to derive them. |
| 4.4 (print) | The print block repeats all light variables inside `@media print { html[data-theme] { ... } }` and sets `color-scheme: light` | Implements the Q-5 proposal as written; listed here because the variable list is duplicated. |
| 4.4 (`theme-switching`) | Selector also includes `html.theme-switching` itself, not only descendants | Covers transitions on the root element; no visible difference otherwise. |
| 4.2 (pre-paint) | Inline script has a one-line comment and the constants `var DEFAULT`, `var FOLLOW_OS`, `var PERSIST` are matched by the unit test with exact spacing | Needed by the drift test (Q-9); behaviour equals the design snippet. |
| 4.4 (`--tt-brand-300/400`) | Light values are the design proposal values; not changed | None (listed for completeness of Q-10 review). |

## Design problems raised

| ID | Problem | Proposed fix |
| --- | --- | --- |
| DP-1 | With `--tt-white` set to charcoal in light, utilities like `bg-white/5`, `border-white/10`, `hover:bg-white/10` become a charcoal tint on cream. Contrast of text on them is fine, but glass surfaces look darker than in dark theme. Not verified in a browser by the developer. | Tester or human to check visually in WI-10; if unwanted, introduce a separate `--tt-surface` variable. |
| DP-2 | `bg-brand-500 text-white` (active tabs, primary button) renders charcoal `#303841` on teal `#76ABAE` in light, about 4.9:1 by calculation; accepted under Q-11. | None needed; recorded for the tester (AC8). |
| DP-4 | Existing active view tabs and other pre-existing `bg-brand-500 text-white` usages render white on `#76ABAE` in the dark theme (about 2.56:1, the value measured for the old toggle label). Not changed, per the human instruction. | Human to decide: change the pre-existing pattern to a dark label (as done for `ThemeToggle`) or accept. |
| DP-3 | `text-slate-500` placeholders use `107 100 86` in light (same as `slate-400`), which removes distinction between the two shades (as in the Q-10 proposal). | Accept, or choose another light shade. |

## Test results

Command run in `timetable-app/`:

```bash
npm test
```

Summary lines (`node --no-warnings --test test/`), re-run after iteration 2: `ℹ tests 81`, `ℹ pass 81`, `ℹ fail 0`, `ℹ cancelled 0`, `ℹ skipped 0`.

Iteration 2, command run in `tests/` (after rebuilding `public/`):

```bash
npx playwright test
```

Summary line: `44 passed (25.6s)`; TC-16, TC-17, TC-18 and TC-19 (dark and light) pass, all other tests stay green. Results files in `docs/TIME-30/testing/results/` were rewritten by the run and not committed by the developer.

- New file `test/theme.test.js`: 8 of 8 pass.
- In iteration 1 the Playwright e2e (WI-10) was not run; in iteration 2 it was run only to verify the AC8 fixes (tests are tester-owned and unchanged).
- No browser check of the running app was done by the developer.

## Build

`public/` rebuilt with `npm run build` in `timetable-app/frontend/` (vite 6.4.6, 1597 modules) and committed in its own commit `0485a52` (`TIME-30: rebuild public assets`). New assets: `index-Ba5gk_Hw.css` (26.65 kB), `index-4xW03pGj.js` (191.12 kB).

Iteration 2: rebuilt again (vite) and committed in `5cf4a63` (`TIME-30: rebuild public assets`); assets `index-Cv9quBM9.css` (26.68 kB), `index-Bvk6qXcK.js` (191.12 kB).

## Jira updates

| Story | Transition | Comment posted |
| --- | --- | --- |
| TIME-30 | To `In Progress` at start of development (transition id 21) | Yes, comment 10012: branch, nine commit hashes, test result |
| TIME-30 | None in iteration 2 (workflow has no in-review or testing state) | Yes, comment 10015: commits `0da560b`, `dc4202f`, `285ea15`, `391df43`, `5cf4a63`, test results |

## Known limitations

Derived light-theme values for human review (Q-10). Background `#f6f3ec`; ratios are WCAG 2.1 relative luminance. "On tint" is the colour over `rose-500` at 10% on the background, the case for banners.

| Variable | Light value (R G B) | Hex | Ratio on `#f6f3ec` | Ratio on 10% orange tint |
| --- | --- | --- | --- | --- |
| `--tt-rose-200` | `150 40 10` | `#96280a` | 7.28 | 6.50 |
| `--tt-rose-300` | `170 50 15` | `#aa320f` | 5.97 | 5.34 |
| `--tt-amber-200` | `140 60 0` | `#8c3c00` | 6.86 | 6.13 |
| `--tt-amber-300` | `160 70 0` | `#a04600` | 5.62 | 5.02 |
| `--tt-pink-300` | `165 55 30` | `#a5371e` | 5.99 | 5.35 |
| `--tt-slate-500` (proposal) | `107 100 86` | `#6b6456` | 5.29 | 4.73 |
| `--tt-brand-300` (proposal) | `58 90 96` | `#3a5a60` | 6.74 | 6.02 |
| `--tt-brand-400` (proposal) | `76 116 122` | `#4c747a` | 4.64 | 4.14 |
| `--tt-sky-300` (proposal) | `76 116 122` | `#4c747a` | 4.64 | 4.14 |
| `--tt-emerald-300` (proposal) | `58 90 96` | `#3a5a60` | 6.74 | 6.02 |
| `--tt-white` (proposal) | `48 56 65` | `#303841` | 10.72 | 9.58 |

- Iteration 2 changed `--tt-sky-300` light to `58 90 96` (6.74 on the background) and `--tt-amber-300` light to `140 60 0` (6.86 on the background); the table above shows iteration-1 values for those two rows. `sky-300` is only used for the Work chip text and the decorative `to-sky-300` bar gradient (`lib/categoryMeta.js`), so no other text uses it. The Day Planner eyebrow now uses `text-brand-300` (6.74 on the background). The pressed `ThemeToggle` label uses fixed `#1c2127` on `bg-brand-500` (about 6:1, same in both themes).
- `brand-400` and `sky-300` (4.14 on an orange tint) are below 4.5:1 if used as text on tinted banners; `brand-400` is used for focus rings (non-text, 3:1 required), where 4.64 on the base background passes. Tester should check whether `sky-300` is used as text on a tint.
- `.bg-white/5` and similar utilities were not checked visually (see DP-1).
- The cursor glow keeps its purple colour in light with `mix-blend-mode: multiply`; legibility not checked in a browser.
- `ThemeToggle` accessible name is fixed `Dark theme`; the icon shows Moon when dark and Sun when light.
- Line endings: several touched files use CRLF in the working tree; git normalises them (autocrlf), diffs are small.
- README and CHANGELOG are not updated (WI-11, documenter). No API change.

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Are the derived light orange values (rose-200/300, amber-200/300, pink-300) and the proposal values for slate-500, brand-300/400, emerald, sky, violet acceptable after visual review? | Product owner (Ritik Gaur) | `index.css` light variables; AC8, NFR-1. |
| Q-2 | Should `bg-white/5` glass surfaces look darker in light (DP-1), or should a separate surface variable be introduced? | Product owner / designer | `index.css`, `tailwind.config.js`; AC8. |
