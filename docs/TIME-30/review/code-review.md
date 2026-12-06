# Code review - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 5 - Review (iteration 2, re-review) |
| Author | code-reviewer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/ticket.md`; `docs/TIME-30/analysis/requirements.md` (AC1-AC10, NFR-1); `docs/TIME-30/design/low-level-design.md` (4.4, 6); `docs/TIME-30/development/dev-notes.md` (iteration 2, WI-12-WI-16, DP-4); `docs/TIME-30/testing/test-report.md` (F-1-F-4, TIME-31-TIME-34); iteration-1 review (CR-1-CR-6); human decision accepting DP-4 (from the prompt); commands `git log 0485a52..HEAD`, `git diff 0485a52...HEAD`, `git diff --check 0485a52...HEAD`, `npm test`, `npx vite build --outDir <temp>` + `cmp`, WCAG 2.1 contrast computed with a local `node -e` script |
| Jira | Synced (TIME-30) |

## Verdict

APPROVE

Blockers: 0, Major: 0, Minor: 3, Nit: 4

- CR-1 (major) and CR-2 (minor) are fixed. CR-3 to CR-6 stay open as the human did not ask for them and the new commits do not touch them. The four new AC8 fixes meet 4.5:1 and cause no regression. The new findings are one minor (CR-7, DP-4 accepted limitation) and two nits.

## Scope reviewed

- Re-review range: `0485a52...HEAD` (`0485a52..5cf4a63`), 5 commits. The whole branch head (`develop...HEAD`, 14 commits) was checked for regressions in the areas these commits touch. Uncommitted working-tree changes (agents, docs, hooks) were not reviewed.
- Commits mapped to work items (one per WI, all messages start with `TIME-30:`):

| Commit | Work item | Files |
| --- | --- | --- |
| `0da560b` | WI-12 (TIME-31) | `timetable-app/frontend/src/index.css` (light `:52` and print `:149`: `--tt-sky-300` `76 116 122` to `58 90 96`) |
| `dc4202f` | WI-13 (TIME-32) | `timetable-app/frontend/src/index.css` (light `:57` and print `:154`: `--tt-amber-300` `160 70 0` to `140 60 0`) |
| `285ea15` | WI-14 (TIME-33) | `timetable-app/frontend/src/App.jsx:111` (`text-brand-300/80` to `text-brand-300`) |
| `391df43` | WI-15 (TIME-34) | `timetable-app/frontend/src/components/ThemeToggle.jsx:16` (pressed `text-white` to `text-[#1c2127]`) |
| `5cf4a63` | WI-16 | `timetable-app/public/index.html`, `public/assets/index-Cv9quBM9.css`, `public/assets/index-Bvk6qXcK.js` (old `index-Ba5gk_Hw.css`, `index-4xW03pGj.js` removed) |

- No scope creep: 7 files changed, all covered by WI-12 to WI-16. No change to `test/`, `tests/`, `server.js`, `lib/api.js`, `package.json`, `frontend/package.json` or any lockfile (`git diff 0485a52...HEAD --stat`).
- `npm test` in `timetable-app/` at HEAD: `ℹ tests 81`, `ℹ pass 81`, `ℹ fail 0`, `ℹ cancelled 0`, `ℹ skipped 0`.
- `git diff --check 0485a52...HEAD -- timetable-app/frontend`: no errors.
- `public/` rebuild check: `npx vite build --outDir <temp>` produced `index-Cv9quBM9.css` and `index-Bvk6qXcK.js`, byte-identical (`cmp`) to the committed files. The built `index.html` equals `public/index.html` apart from CR line endings. No hand edits, no unrelated churn.
- Dark theme: the `:root` block (`index.css:8-32`) is not in the diff. The only dark-visible change is the pressed `ThemeToggle` label (`ThemeToggle.jsx:16`); the pressed state exists only when the theme is dark.
- Print block: the light block (`index.css:34-58`) and the print block (`index.css:131-155`) were compared line by line at HEAD. All 23 `--tt-*` values are identical, including the two changed ones.
- Re-verification of iteration-1 findings:

| ID | Previous severity | Status | Evidence |
| --- | --- | --- | --- |
| CR-1 | major | Fixed | `index.css:52` and `:149` now `58 90 96`. Work chip `text-sky-300` on `bg-sky-500/15` computes 5.50:1 on glass, 5.27:1 on the entry row tint (`EntryItem.jsx:149` `bg-white/[0.03]`), 6.02:1 on cream. Was 3.79 / 3.63 / 4.14. |
| CR-2 | minor | Fixed | `App.jsx:111` `text-brand-300` without alpha: 6.74:1 on cream in light. |
| CR-3 | minor | Not fixed (out of scope) | Commit `82ff1df` still precedes `469ad61`; history not rewritten. |
| CR-4 | minor | Not fixed (out of scope) | `test/theme.test.js` unchanged in the range. |
| CR-5 | nit | Not fixed (out of scope) | `index.css:121` still reads "`color-scheme: dark` on the <select>". |
| CR-6 | nit | Not fixed (out of scope) | Still no automated check. The copies were kept in sync by hand this time (verified above), which is the risk CR-6 describes. |

## Findings

| ID | File:line | Severity | Category (correctness/security/error handling/tests/style/design) | Comment | Suggested fix | Story/AC |
| --- | --- | --- | --- | --- | --- | --- |
| CR-3 | commit `82ff1df` (`timetable-app/test/theme.test.js:147-158`) | minor | tests | Carried over from iteration 1, unchanged. `82ff1df` alone fails 1 test because the sync test comes before the WI-3 script. This breaks `git bisect` and per-commit CI only. | Reorder WI-2 and WI-3 before merge, or record the exception in the PR description. | TIME-30 / AC7 |
| CR-4 | `timetable-app/test/theme.test.js:150-157` | minor | tests | Carried over, unchanged. The drift test compares strings only and never runs the inline pre-paint script. | Run the extracted script with `node:vm` against fake `localStorage`/`matchMedia` and compare with `resolveTheme`. | TIME-30 / AC7 |
| CR-7 | `timetable-app/frontend/src/App.jsx:197`; `timetable-app/frontend/src/components/ui/Button.jsx:2` | minor | design | DP-4, accepted by the human as a known limitation (not blocking). The active view tab and the primary button still use `text-white` on `bg-brand-500` (`#76ABAE`): 2.56:1 in dark, below 4.5:1. This is pre-existing, but after `391df43` the pressed toggle (6.33:1, dark label) sits next to the active tab (white label) in the same header group (`App.jsx:114`), so two pressed controls now look different. | Track as a follow-up ticket: apply the same dark label (`#1c2127`, 6.33:1) to `App.jsx:197` and `Button.jsx:2` primary. Or record the limitation in the FRD known limitations (WI-11). | TIME-30 / AC8 |
| CR-5 | `timetable-app/frontend/src/index.css:121-123` | nit | style | Carried over, unchanged. The comment still refers to `color-scheme: dark` on the select. | Reword to "`color-scheme` from the active theme on the <select> isn't enough in Chromium: ...". | TIME-30 / AC8 |
| CR-6 | `timetable-app/frontend/src/index.css:131-155` | nit | style | Carried over. The print block duplicates the 23 light variables with no automated equality check. Iteration 2 updated both copies correctly by hand. | Add a unit test that parses `index.css` and asserts that the light and print `--tt-*` declarations are equal, or add cross-reference comments in both blocks. | TIME-30 / AC10 |
| CR-8 | `timetable-app/frontend/src/components/ThemeToggle.jsx:16` | nit | style | The arbitrary value `text-[#1c2127]` is a raw hex outside the remapped palette. It is deliberate, because `slate-950` flips to cream in light (`index.css:46`) and the label must stay dark on fixed teal. But a reuse for CR-7 would copy the magic value. | Add a non-switching named colour in `tailwind.config.js` (for example `ink: '#1c2127'`) and use `text-ink`, with a comment that it is the same in both themes. | TIME-30 / AC8 |
| CR-9 | `timetable-app/frontend/src/index.css:56-57` (and print `:153-154`) | nit | design | Light `--tt-amber-300` now equals `--tt-amber-200` (`140 60 0`), so the two shades can no longer be told apart in light. Usage: `amber-300` is the Break chip text and the `to-amber-300` bar end (`lib/categoryMeta.js:9`); `amber-200` is banner text. No contrast impact (Break chip 5.50:1 glass, 5.27:1 row). The LLD 4.4 table (`low-level-design.md:133`, `:138`) still shows the old `sky-300` proposal and `TBD` for `amber-300`. | Accept (record under Q-10 in the design or FRD), or pick a distinct value of at least 4.5:1 on the row tint for `amber-300`. Update the LLD 4.4 values when the design is next revised (designer). | TIME-30 / AC8 |

## Acceptance criteria check

| Story | AC | Implemented (Yes/No/Partial) | Evidence |
| --- | --- | --- | --- |
| TIME-30 | AC1 | Yes | Unchanged since iteration 1: `App.jsx:117` renders `<ThemeToggle>` in the header controls group (`App.jsx:114`) in both views. |
| TIME-30 | AC2 | Yes | Unchanged: `toggleTheme` and the `applyTheme` effect (`App.jsx:70-72`, `:93-97`). Variable changes only affect light values. |
| TIME-30 | AC3 | Yes | Unchanged: `lib/theme.js:16-20` `nextTheme`; unit test passes. |
| TIME-30 | AC4 | Yes | Unchanged: native `<button>` with `focus-visible:ring-brand-400` (`ThemeToggle.jsx:15`). `brand-400` was not changed. |
| TIME-30 | AC5 | Yes | Unchanged: `aria-pressed={pressed}` (`ThemeToggle.jsx:13`), name `Dark theme`, icon `aria-hidden`. |
| TIME-30 | AC6 | Yes | Unchanged: persist on click only (`App.jsx:96`); storage failure unit tests pass. |
| TIME-30 | AC7 | Yes | Unchanged: pre-paint script in `frontend/index.html:6-26` and `public/index.html:6-26` (only the asset names changed in `public/index.html:29-30`). Behaviour test gap remains (CR-4). |
| TIME-30 | AC8 | Yes | All four failures from the test report are fixed by computation: Work chip 5.50:1 glass / 5.27:1 row (TIME-31, was 3.63:1); Break chip 5.50:1 glass / 5.27:1 row / 6.02:1 cream (TIME-32, was 4.31:1); Day Planner 6.74:1 (TIME-33, was 4.21:1); pressed toggle `#1c2127` on `#76ABAE` 6.33:1 (TIME-34, was 2.56:1). Other `brand-300` text: `WeekView.jsx:52` "· Today" on `bg-brand-500/15` 5.27:1 light, and `GeneratorPanel.jsx:127` is an icon. `sky-300` is otherwise only the `to-sky-300` bar gradient (`categoryMeta.js:5`), which is decorative. Dark chips unchanged (Work 6.33:1, Break 6.68:1). Dev-notes report Playwright TC-16 to TC-19 passing (44 passed); the reviewer did not re-run Playwright. Known limitation: DP-4 (CR-7). |
| TIME-30 | AC9 | Yes | Unchanged: `html.theme-switching *` (`index.css:65-71`); `motion-reduce:hover:scale-100` kept on the toggle (`ThemeToggle.jsx:15`). |
| TIME-30 | AC10 | Yes | Print block (`index.css:131-155`) updated together with the light block; all 23 values identical at HEAD. Toggle still inside `no-print` (`App.jsx:114`). |

## Design conformance

| Design item | Matches (Yes/No) | Note |
| --- | --- | --- |
| LLD 4.4 light values for `sky-300` and `amber-300` | No | `sky-300` is now `58 90 96`, not the LLD proposal `76 116 122` (`low-level-design.md:133`). `amber-300` was `TBD (Q-10)` and is now `140 60 0`. Both changes follow LLD 6 (AC8 / NFR-1 at least 4.5:1) and the human send-back on TIME-31/TIME-32. The LLD table is stale (CR-9). |
| LLD 4.4 dark values unchanged | Yes | `:root` not in the diff. |
| LLD 4.4 print block mirrors light | Yes | Both blocks changed in the same commits; values identical. |
| LLD 4.5 `ThemeToggle` classes | No | Pressed label changed from `text-white` to `text-[#1c2127]` to meet LLD 6 / AC8 (TIME-34). Props, `aria-pressed`, name, icon and target size unchanged. Fixed hex outside the palette (CR-8). |
| LLD 4.6 `App.jsx` header | Yes | Only the eyebrow alpha was removed (`App.jsx:111`); state, effect and handler unchanged. |
| `public/` rebuilt from `frontend/src` | Yes | Byte-identical temp build (`index-Cv9quBM9.css`, `index-Bvk6qXcK.js`). |
| No new dependency, no API/DB change | Yes | No `package.json`, lockfile, `server.js` or `lib/api.js` change in the range. |

## Security check

| Check (injection, input validation, path traversal, XSS, error leakage) | Result | Note |
| --- | --- | --- |
| injection | Pass | No server or SQL code changed. |
| input validation | Pass | No input handling changed; theme allow-list (`lib/theme.js:12-14`, pre-paint script) untouched. |
| path traversal | Pass | `server.js` static serving untouched. |
| XSS | Pass | Only static Tailwind class strings and CSS custom property values changed; no interpolated user data. |
| error leakage | Pass | No error paths changed. |
| secrets and staged files | Pass | The 5 commits touch only the 7 files listed in Scope. No `.env`, `node_modules`, `data/*.db`, `approvals.json` or `docs/TIME-30/progress.md`. The test results files rewritten by the developer's Playwright run were not committed (dev-notes Test results). |

## Test adequacy

- `npm test`: 81 pass, 0 fail, 0 skipped at HEAD. No unit test was added or changed in iteration 2, which is acceptable because the fixes are CSS and class values only.
- AC8 contrast is covered by the tester's Playwright TC-16 to TC-19 (tester-owned, unchanged). The developer reports 44 passed after the rebuild. The reviewer verified the same values by computation (Work and Break on glass, row tint and cream; Day Planner; pressed toggle) but did not re-run Playwright. The tester's Phase 6 re-run is the authoritative check.
- Iteration-1 note: the reviewer computed the Break chip only on glass (4.51:1) and missed the row tint (`bg-white/[0.03]`, 4.31:1) that TC-17 caught. In this iteration all chip ratios were also computed on the row tint.
- Remaining gaps: inline script behaviour (CR-4), light/print equality (CR-6), and no automated contrast check for the active view tab (DP-4, CR-7).

## PR comments

pending sync. No pull request exists for `feature/TIME-30-theme-toggle`, so findings are recorded here only.

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Should DP-4 (white on `#76ABAE`, 2.56:1 on the active view tab `App.jsx:197` and primary button `Button.jsx:2` in dark) get a follow-up Jira ticket, or be recorded only as a known limitation in the FRD? | Product owner (Ritik Gaur) | AC8 for pre-existing controls; CR-7. |
| Q-2 | Is it acceptable that light `amber-300` equals `amber-200` (`140 60 0`), and should the designer update LLD 4.4 with the final `sky-300`/`amber-300` values? | Product owner / designer | CR-9; design traceability for Q-10. |
| Q-3 | The toggle's own background transition during the switch (iteration-1 Q-2) and the visual look of glass surfaces and `multiply` glow in light (iteration-1 Q-4) were not verified by the reviewer in a browser. Were they confirmed in Phase 6? | Tester | AC8, AC9. |
