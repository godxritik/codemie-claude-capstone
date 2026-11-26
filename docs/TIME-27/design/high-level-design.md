# High-Level Design - TIME-27 Animate congratulations message

Sources: requirements AC1-AC8; plan WI-1..WI-7. Confluence: pending sync.

## 1. Modules touched

| Module | Change | Work item | AC |
|--------|--------|-----------|----|
| `timetable-app/frontend/tailwind.config.js` | Add keyframes `congrats-in`, `congrats-fade`, `icon-pop`, `shimmer-sweep` and matching `animation` utilities. Existing `fade-in`, `blob` untouched. | WI-1 | AC1, AC2, AC5, AC7 |
| `timetable-app/frontend/src/App.jsx` | `notifySuccess(message, opts = {})` stamps `{ type, message, variant, id }`; `id` from a `useRef` counter. Existing single-arg callers (`run`'s `success`) unchanged. | WI-2 | AC3, AC4 |
| `timetable-app/frontend/src/components/ScheduleView.jsx` | Congrats call passes `{ variant: 'congrats' }`. Message text unchanged. | WI-3 | AC1, AC4, AC6 |
| `timetable-app/frontend/src/components/ui/AlertBanner.jsx` | Congrats branch: stable live-region wrapper, keyed inner card, entrance / icon-pop / shimmer classes, reduced-motion branch via hook. Non-congrats output visually unchanged. | WI-4 | AC1-AC8 |
| `timetable-app/frontend/src/components/ui/usePrefersReducedMotion.js` | Reused, not modified. | WI-4 | AC5 |
| `timetable-app/public/*` (built assets) | Rebuild via `npm run build` if tracked. | WI-5 | all |

Not touched: backend (`server`, routes, `node:sqlite` DB), `lib/api.js`, all other components, `index.css`, `package.json`.

## 2. Data flow

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant SV as ScheduleView
  participant API as REST API (unchanged)
  participant APP as App (notice state)
  participant AB as AlertBanner
  participant MQ as matchMedia (reduced motion)
  MQ-->>AB: prefersReduced (hook, subscribed since app mount)
  U->>SV: check last incomplete task
  SV->>API: PATCH /api/entries/:id {done:true}
  API-->>SV: 200
  SV->>API: GET /api/entries?date=
  API-->>SV: entries (all tasks done)
  SV->>APP: notifySuccess(msg, {variant:'congrats'})
  APP->>APP: setNotice({type:'success', message, variant:'congrats', id: ++seq})
  APP->>AB: notice
  AB->>AB: inner card mounts with key=id
  alt prefersReduced
    AB-->>U: opacity-only fade (congrats-fade), no icon pop, no shimmer
  else normal motion
    AB-->>U: congrats-in + icon-pop + one shimmer sweep (finite)
  end
```

Replay (AC3): undo (no notice change) then re-complete -> new `notifySuccess` -> new `id` -> inner card key changes -> React remounts -> CSS animations restart.

Dismiss/replace (AC8): `setNotice(null)` unmounts the banner (animations stop with the node, no timers to clear); a different notice changes key/classes and renders its own style.

## 3. Notice data shape

| Field | Type | Set by | Notes |
|-------|------|--------|-------|
| `type` | `'success' \| 'error'` | notifySuccess / notifyError | unchanged |
| `message` | `string` | caller | unchanged |
| `variant` | `'congrats' \| undefined` | notifySuccess opts | NEW; only ScheduleView sets it |
| `id` | `number` (positive integer, monotonically increasing per page session) | notifySuccess | NEW; React key for replay |

## 4. API changes

None. No endpoint is added, removed or modified.

| Method | Path | Change |
|--------|------|--------|
| - | - | No API changes (presentation-only Story) |

## 5. Database changes

None. No schema, migration or seed changes.

## 6. Non-functional

- Performance: transform/opacity only, GPU-composited; total motion about 1.4 s then static (AC7).
- Accessibility: `role="status"` on a stable wrapper, unchanged text, decorative layers `aria-hidden`, dismiss button unchanged (AC6).
- Reduced motion: opacity-only 300 ms fade, no transform (AC5; human-approved default).
- Print: `.no-print` on wrapper (AC8).
- Testing: manual checklist (WI-6); no new test dependency.
