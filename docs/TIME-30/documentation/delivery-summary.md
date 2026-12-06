# Delivery summary - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 7 - Documentation |
| Author | documenter |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/testing/test-report.md`; `docs/TIME-30/development/dev-notes.md`; `docs/TIME-30/review/code-review.md`; `approvals.json`; `docs/TIME-30/documentation/frd.md` |
| Jira | Synced (TIME-30) |

## Outcome

Delivered, with known limitations. The theme toggle works in day and week views with persistence, OS-preference first visit, pre-paint theme, print always light and reduced-motion handling. All automated tests pass (unit 81/81, e2e 44/44, Chromium). Two manual cases (TC-23 visual, TC-24 screen reader) were not executed and several review items stay open. Nothing is pushed, no PR exists and nothing is merged to `develop`.

## What was built

| Story | Summary | Status |
| --- | --- | --- |
| TIME-30 | Theme toggle (`ThemeToggle.jsx`, `lib/theme.js`, inline pre-paint script, light and dark CSS variables in `index.css`, print always light); `public/` rebuilt. | Delivered with limitations |
| TIME-31 | Fix light Work chip contrast (`--tt-sky-300`), commit `0da560b`. | Verified fixed, Jira open |
| TIME-32 | Fix light Break chip contrast (`--tt-amber-300`), commit `dc4202f`. | Verified fixed, Jira open |
| TIME-33 | Fix light Day Planner eyebrow contrast (`text-brand-300`), commit `285ea15`. | Verified fixed, Jira open |
| TIME-34 | Fix dark toggle label contrast (`text-[#1c2127]`), commit `391df43`. | Verified fixed, Jira open |

## Traceability

| Story | AC | Design section | Code (file) | Commit | Test (TC) |
| --- | --- | --- | --- | --- | --- |
| TIME-30 | AC1 | low-level-design.md section 4 | `timetable-app/frontend/src/components/ThemeToggle.jsx`, `timetable-app/frontend/src/App.jsx` | `0a6460b` | TC-1 |
| TIME-30 | AC2, AC3 | low-level-design.md section 4 | `timetable-app/frontend/src/lib/theme.js`, `timetable-app/frontend/src/App.jsx` | `3568ae1`, `0a6460b` | TC-2, TC-3 |
| TIME-30 | AC4 | low-level-design.md section 6 | `timetable-app/frontend/src/components/ThemeToggle.jsx` | `0a6460b` | TC-4 |
| TIME-30 | AC5 | low-level-design.md section 6 | `timetable-app/frontend/src/components/ThemeToggle.jsx` | `0a6460b` | TC-5, TC-24 (not executed) |
| TIME-30 | AC6 | low-level-design.md section 4 | `timetable-app/frontend/src/lib/theme.js` | `3568ae1` | TC-6, TC-7, TC-8 |
| TIME-30 | AC7 | low-level-design.md section 4.2 | `timetable-app/frontend/index.html`, `timetable-app/frontend/src/lib/theme.js` | `469ad61` | TC-9, TC-10, TC-11, TC-12, TC-13 |
| TIME-30 | AC8 | low-level-design.md section 4.4 | `timetable-app/frontend/src/index.css`, `timetable-app/frontend/tailwind.config.js` | `c16acc2`, `7ab6934`, `e19d6d0`, `bfcf038`, `0da560b`, `dc4202f`, `285ea15`, `391df43` | TC-14 to TC-19, TC-23 (not executed) |
| TIME-30 | AC9 | low-level-design.md section 4.4 | `timetable-app/frontend/src/index.css` | `bfcf038` | TC-20 |
| TIME-30 | AC10 | low-level-design.md section 4.4 | `timetable-app/frontend/src/index.css` | `bfcf038` | TC-21, TC-22 |

## Test summary

- Unit (`npm test`, `timetable-app/`): Total 81 / Passed 81 / Failed 0 / Skipped 0.
- E2E (Playwright, all specs, Chromium): Total 44 / Passed 44 / Failed 0 / Skipped 0; `theme-toggle.spec.js` accounts for 27.
- Test cases: 22 automated TC PASS; TC-23 and TC-24 SKIPPED (manual, not executed).
- Iteration 1 testing failed on AC8 (TC-16 to TC-19); iteration 2 passed after the fixes.
- Source: `docs/TIME-30/testing/test-report.md`; raw output in `docs/TIME-30/testing/results/`.

## Known limitations and open bugs

- Chromium only; Firefox and Safari not tested.
- TC-23 (visual) and TC-24 (screen reader) not executed.
- DP-4 / CR-7: pre-existing white-on-teal (2.56:1 in dark) tabs and primary buttons left unchanged.
- Open review items: CR-3 (commit `82ff1df` fails one test when taken alone), CR-4, CR-5, CR-6, CR-8, CR-9.
- The Jira workflow lacks In Review and In Testing statuses (mismatch with `jira.config.json`).
- Bugs TIME-31 to TIME-34 are verified fixed but left open in Jira for the human to close.
- TIME-30 is not transitioned to Done: known limitations are open and the human has not decided.

## Approval history

| Phase | Decision | Date | Reviewer note |
| --- | --- | --- | --- |
| analysis | approved (iteration 1) | 2026-12-06 | Approved as written; open questions Q-1..Q-8 remain unresolved |
| plan | approved (iteration 1) | 2026-12-06 | Approved as written; Q-1..Q-3 still need a decision before development |
| design | approved (iteration 1) | 2026-12-06 | Approved as written; decisions: default dark, persist in localStorage, follow OS on first visit, inline script, print always light, developer derives light oranges at 4.5:1 or better |
| development | approved (iteration 2) | 2026-12-06 | Testing FAIL on AC8 (TIME-31..34) sent back to developer; rework approved; DP-4 accepted as known limitation |
| review | approved (iteration 2) | 2026-12-06 | Iteration 1 CHANGES_REQUESTED accepted as-is, re-review required; APPROVE accepted; CR-3, CR-4, CR-7 and nits remain open as non-blocking |
| testing | approved (iteration 2) | 2026-12-06 | Re-test after rework; PASS accepted; TC-23/TC-24 manual not executed; Chromium only |
| documentation | in progress, awaiting human decision | 2026-12-06 | Documents written with status For review |

## Links

- Jira: TIME-30 (bugs TIME-31, TIME-32, TIME-33, TIME-34).
- Confluence: pending sync (see `docs/TIME-30/documentation/confluence-links.md`).
- Branch: `feature/TIME-30-theme-toggle` (head `5cf4a63`), local only.
- PR: none; nothing pushed or merged to `develop`.
