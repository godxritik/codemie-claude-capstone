# Pull Request Draft - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 2 - Plan |
| Author | planner |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/plan/implementation-plan.md`; `docs/git-workflow-strategy.md`; `timetable-app/package.json` |
| Jira | Synced (TIME-30) |

## Title

TIME-30: add theme toggle button to the header

## Base and head

`main` <- `develop` (per `docs/git-workflow-strategy.md`). Work is done on `feature/TIME-30-theme-toggle` and merged into `develop` first. Draft only; not opened.

## Summary

- Add a header toggle that switches the whole UI between two themes without a page reload.
- Toggle is keyboard operable, has an accessible name and state, and is hidden in print.
- Selected theme is restored on reload; default rule and storage depend on open questions Q-1 to Q-3 (open, see plan).
- Frontend only; no API, backend or database change.

## Changes

| Work item | Change | Files |
| --- | --- | --- |
| WI-1 | Pure theme helper with allow-list | `timetable-app/frontend/src/lib/theme.js` |
| WI-2 | Unit tests for the helper | `timetable-app/test/theme.test.js` |
| WI-3 | Apply initial theme before first paint | `timetable-app/frontend/index.html`, `timetable-app/frontend/src/main.jsx` |
| WI-4 | Theme-aware palette (size open, see plan) | `timetable-app/frontend/tailwind.config.js`, `timetable-app/frontend/src/index.css` |
| WI-5 | CSS: color-scheme, select options, print, reduced motion | `timetable-app/frontend/src/index.css` |
| WI-6 | `ThemeToggle` component and state wiring | `timetable-app/frontend/src/App.jsx`, `timetable-app/frontend/src/components/ThemeToggle.jsx` |
| WI-7 | Components follow active theme (size open, see plan) | `timetable-app/frontend/src/components/ui/*.jsx`, `timetable-app/frontend/src/components/*.jsx` |
| WI-8 | Background decor and cursor glow in both themes | `timetable-app/frontend/src/components/CursorGlow.jsx`, `timetable-app/frontend/src/App.jsx` |
| WI-9 | Rebuild generated frontend | `timetable-app/public/` |
| WI-10 | Gherkin and Playwright tests | `tests/features/TIME-30-theme-toggle.feature`, `tests/e2e/theme-toggle.spec.js` |
| WI-11 | README and CHANGELOG | `timetable-app/README.md`, `CHANGELOG.md` |

## Testing

```bash
cd timetable-app && npm test
cd timetable-app/frontend && npm run build
cd tests && npx playwright test theme-toggle
```

- `npm test`: all suites pass, including `test/theme.test.js`.
- `npm run build`: completes and updates `timetable-app/public/`.
- Playwright `theme-toggle`: all scenarios for AC1 to AC10 pass.

## Jira

TIME-30 (Task, anchor issue; no child issues).

## Risks and rollback

- Main risks: unresolved Q-1 (light palette size), missed hard-coded colours, contrast below 4.5:1, stale `public/` build (see `implementation-plan.md` R-1 to R-10).
- Rollback: `git revert` the `TIME-30:` commits including the `public/` rebuild; rebuild `public/` if needed. No schema or data cleanup.

## Checklist

- [ ] Unit and API tests pass (`npm test`)
- [ ] `public/` rebuilt and committed
- [ ] E2E tests pass
- [ ] README and CHANGELOG updated
- [ ] Open questions Q-1 to Q-9 answered
