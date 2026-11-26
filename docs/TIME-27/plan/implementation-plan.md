# Implementation Plan - TIME-27 Animate congratulations message

Source: docs/TIME-27/analysis/requirements.md. Human-approved defaults: subtle only (no sparkles/confetti), no auto-dismiss, reduced-motion = opacity-only fade, no new test dependency (manual verification).

## Git strategy (docs/git-workflow-strategy.md)
- Branch: `feature/TIME-27-animate-congratulations-message`, created from up-to-date `develop` (`git fetch`, fast-forward `develop`, then branch). Not created by the planner.
- Commits: one per work item, message prefix `TIME-27: `. Stage files by name. Do not stage the uncommitted `approvals.json`/`progress.md`/docs unless the pr-agent handles them.
- Merge feature into `develop` first. No push and no PR to `main` unless the user asks.
- Sync with develop by merge, not rebase.

## Design summary
- `tailwind.config.js`: add keyframes `congrats-in` (opacity 0->1, translateY(8px) scale(.98) -> none), `icon-pop` (scale .6 -> 1.15 -> 1), `shimmer-sweep` (translateX -100% -> 100%, opacity-limited), plus `congrats-fade` (opacity only) for reduced motion. All finite, ~500 ms entrance, ease-out; transform/opacity only.
- `App.jsx`: `notifySuccess(message, opts)` stores `{type, message, variant, id}` where `id` is an incrementing counter (useRef) so a repeat congrats gets a new identity.
- `ScheduleView.jsx`: pass `{ variant: 'congrats' }` on the congrats call only.
- `AlertBanner.jsx`: if `notice.variant === 'congrats'`, use `usePrefersReducedMotion()`; render the banner with `key={notice.id}` (restarts animation on replay), the congrats entrance class (or opacity-only class when reduced), icon pop class (omitted when reduced), and an `aria-hidden` overflow-hidden shimmer layer (omitted when reduced). Keep `role="status"`, text, dismiss button, `no-print`. Other notices keep `animate-fade-in` unchanged.

## Work items

| ID | Story | Description | Estimate | Depends on | Owner agent | Validated in phase |
|----|-------|-------------|----------|------------|-------------|--------------------|
| WI-1 | TIME-27 (AC1, AC2, AC5, AC7) | Add keyframes and animations to `tailwind.config.js` (congrats-in, icon-pop, shimmer-sweep, opacity-only congrats-fade); transform/opacity only, finite iteration. | 0.5h | none | developer | review, test |
| WI-2 | TIME-27 (AC3, AC4) | Extend `notifySuccess` in `App.jsx` to accept options and stamp each notice with a unique `id`; keep existing callers unchanged. | 0.5h | none | developer | review, test |
| WI-3 | TIME-27 (AC1, AC4) | Pass `{ variant: 'congrats' }` from the congrats call in `ScheduleView.jsx`. | 0.25h | WI-2 | developer | review, test |
| WI-4 | TIME-27 (AC1-AC8) | Implement congrats variant in `AlertBanner.jsx`: keyed re-mount, entrance, icon pop, one-time shimmer, reduced-motion branch via `usePrefersReducedMotion`, aria-hidden decoration, preserved role/dismiss/no-print. | 1.5h | WI-1, WI-2 | developer | review, test |
| WI-5 | TIME-27 (all AC) | Rebuild frontend into `timetable-app/public` if the repo tracks built assets (as TIME-26 did). | 0.25h | WI-4 | developer | review |
| WI-6 | TIME-27 (AC1-AC8) | Manual verification checklist: normal motion entrance; undo/redo replay; other notices unchanged; reduced motion emulation (DevTools) incl. runtime toggle; screen reader announcement; dismiss mid-animation; replaced notice; print preview hides banner; check no layout shift and no new dependency (`package.json` diff). Record results in test docs. | 1h | WI-4, WI-5 | tester | test |
| WI-7 | TIME-27 | Update docs/CHANGELOG entry describing the animation and reduced-motion behavior. | 0.25h | WI-6 | documenter | documentation |

Total about 4.25h.

## Dependencies
WI-1 and WI-2 are parallel; WI-3 after WI-2; WI-4 after WI-1 and WI-2; WI-5 after WI-4; WI-6 after WI-5; WI-7 last.

## Risks and mitigations
- Replay fails because identical notice objects do not remount: use unique `id` as React `key`.
- Reduced-motion not honored by CSS only: use hook plus `motion-reduce:` variants as a belt-and-braces guard.
- Shimmer overflowing or shifting layout: absolute, `overflow-hidden`, `pointer-events-none`, transform only.
- Contrast loss from overlays: shimmer low opacity and behind text; verify contrast.
- Built assets in `public` drift: rebuild (WI-5).
- No automated tests: mitigated by explicit manual checklist (WI-6).

## Rollback
Changes are confined to four frontend files plus rebuilt assets. Revert the TIME-27 commits (`git revert`), or drop the `variant` flag so the banner falls back to the original `animate-fade-in` style. No data or backend impact.
