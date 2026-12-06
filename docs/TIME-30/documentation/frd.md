# Functional requirements document - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 7 - Documentation |
| Author | documenter |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/analysis/requirements.md`; `docs/TIME-30/design/low-level-design.md`; `docs/TIME-30/development/dev-notes.md`; `docs/TIME-30/review/code-review.md`; `docs/TIME-30/testing/test-report.md`; `approvals.json`; `timetable-app/frontend/src/lib/theme.js`; `timetable-app/frontend/src/index.css` |
| Jira | Synced (TIME-30) |

## Purpose and scope

Documents the dark/light theme toggle delivered for TIME-30 on branch `feature/TIME-30-theme-toggle` (head `5cf4a63`). Scope is the frontend only (`timetable-app/frontend/`, rebuilt into `timetable-app/public/`). Backend, API and SQLite are unchanged. Nothing is pushed or merged to `develop`.

## Delivered functional requirements

| FR | Requirement as delivered | Story | AC | Status (Delivered/Partial/Not delivered) | Verified by (TC) |
| --- | --- | --- | --- | --- | --- |
| FR-1 | A `Dark theme` toggle button is shown after the view tabs in the header of the day and week views. | TIME-30 | AC1 | Delivered | TC-1 |
| FR-2 | Activating the toggle switches the whole UI between dark and light without a reload, in both directions. | TIME-30 | AC2, AC3 | Delivered | TC-2, TC-3 |
| FR-3 | The toggle works with Enter and Space and shows a visible focus ring. | TIME-30 | AC4 | Delivered | TC-4 |
| FR-4 | The toggle has the accessible name `Dark theme` and `aria-pressed` matching the active theme. | TIME-30 | AC5 | Delivered | TC-5 (TC-24 screen reader not executed) |
| FR-5 | The chosen theme is stored in `localStorage` key `timetable-theme` on click only and restored after reload; the toggle still works if storage is unavailable. | TIME-30 | AC6 | Delivered | TC-6, TC-7, TC-8 |
| FR-6 | Initial theme: stored value, else the OS `prefers-color-scheme` on first visit, else dark; applied by an inline script in `index.html` before first paint. A tampered stored value is ignored. | TIME-30 | AC7 | Delivered | TC-9, TC-10, TC-11, TC-12, TC-13 |
| FR-7 | Native date, time and select controls follow the active theme, and text and controls meet 4.5:1 contrast in the selectors checked (body, controls, category chips, Day Planner eyebrow, toggle label). | TIME-30 | AC8 | Partial | TC-14, TC-15, TC-16, TC-17, TC-18, TC-19 (TC-23 visual not executed) |
| FR-8 | Under `prefers-reduced-motion: reduce` no colour transition runs on theme change. | TIME-30 | AC9 | Delivered | TC-20 |
| FR-9 | Printing is always light and the toggle is hidden in print. | TIME-30 | AC10 | Delivered | TC-21, TC-22 |

## Non-functional requirements as delivered

| ID | Category (accessibility/performance/security/compatibility) | Requirement with measurable value | Story |
| --- | --- | --- | --- |
| NFR-1 | accessibility | Contrast at least 4.5:1 in both themes for the selectors measured by TC-15 to TC-19 (computed styles). The pre-existing white label on `bg-brand-500` (active tabs, primary button) is 2.56:1 in dark and was not changed (DP-4, CR-7). | TIME-30 |
| NFR-2 | accessibility | Reduced motion: no colour transition starts during the switch (TC-20, Chromium). | TIME-30 |
| NFR-5 | compatibility | Verified in Chromium only (Playwright 1.65.1); Firefox and Safari not tested. | TIME-30 |
| NFR-6 | security | The stored value is accepted only if it is `dark` or `light` (`isTheme` in `frontend/src/lib/theme.js`); other values are ignored (TC-12). | TIME-30 |

## User flows

1. First visit, no stored choice: the page loads in the OS preference theme (dark when there is no preference); nothing is written to storage.
2. Switch: the user clicks (or presses Enter or Space on) the `Dark theme` button; the theme on `html` flips, the Moon/Sun icon changes, `aria-pressed` updates and the choice is saved under `timetable-theme`.
3. Reload: the inline script in `index.html` reads the stored value and sets the theme before first paint.
4. Print: the print stylesheet applies the light variables and hides the toggle regardless of the active theme.

## API reference (changed or new)

None. Frontend-only ticket; no endpoint changed (`server.js` untouched).

## Data model (changed or new)

None. No SQLite change. The only stored data is the browser `localStorage` key `timetable-theme` (value `dark` or `light`).

## Business rules and validation

| Rule | Value | Where enforced |
| --- | --- | --- |
| Default theme | `dark` | `frontend/src/lib/theme.js` `DEFAULT_THEME`; inline script in `frontend/index.html` |
| Follow OS on first visit | `true` (no live follow after load) | `FOLLOW_OS_ON_FIRST_VISIT` in `theme.js`; inline script |
| Persist choice | `true`, key `timetable-theme`, written only on user click | `PERSIST_THEME`, `STORAGE_KEY` in `theme.js` |
| Allowed stored values | `dark`, `light` | `isTheme` in `theme.js` |
| Constants in `theme.js` and `index.html` stay equal | exact string match | `test/theme.test.js` (pre-paint script matches lib/theme.js constants) |
| Print | always light, toggle hidden | `@media print` block in `frontend/src/index.css` |
| Reduced motion | no colour transition | `frontend/src/index.css` (`theme-switching` class rules) |

## Deviations from original requirements

| Requirement | Deviation | Reason |
| --- | --- | --- |
| AC8 / design 4.4 light values | Light orange accents (`rose-200/300`, `amber-200/300`, `pink-300`) were derived by the developer, as the design left them undecided (Q-10). In light, `--tt-white` is remapped to charcoal. | Human decision on Q-10 and Q-11 in the design approval comment. |
| AC2 whole UI | Pre-existing `text-white` on `bg-brand-500` is unchanged in dark. | DP-4 accepted by the human as a known limitation. |

## Known limitations

- Tested in Chromium only; Firefox and Safari not run (NFR-5 not verified for them).
- TC-23 (visual check of glass surfaces, cursor glow, native pickers) and TC-24 (screen reader) were not executed; AC8 and AC5 pass on computed styles and `aria-pressed` only.
- DP-4 / CR-7: active view tabs and primary buttons keep white text on teal, 2.56:1 in dark; left unchanged by human decision.
- Open review items: CR-3 (commit `82ff1df` alone fails one test; branch head is green), CR-4 (drift test compares strings, does not execute the inline script), CR-5 (stale comment), CR-6 (light and print variable blocks duplicated, no automated equality check), CR-8 (raw hex `text-[#1c2127]`), CR-9 (light `amber-300` equals `amber-200`).
- DP-1 (`bg-white/5` surfaces look darker in light) and DP-3 (`slate-400` and `slate-500` identical in light) were not reviewed visually.
- Bugs TIME-31 to TIME-34 are verified fixed (TC-16 to TC-19) but remain open in Jira for the human to close.
- The Jira workflow has no In Review or In Testing status, which does not match `jira.config.json`.
