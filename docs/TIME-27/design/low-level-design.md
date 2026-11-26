# Low-Level Design - TIME-27 Animate congratulations message

Sources: requirements AC1-AC8; plan WI-1..WI-7. Confluence: pending sync.

## 1. Database schema / migration

None. No SQL, no migration, no seed change. Backend (`node:sqlite`) untouched.

## 2. API

None. Existing calls used by the flow (`PATCH /entries/:id`, `GET /entries?date=`) are unchanged in request, response and error behaviour.

## 3. Tailwind config (WI-1; AC1, AC2, AC5, AC7)

Add inside `theme.extend.keyframes` and `theme.extend.animation` of `timetable-app/frontend/tailwind.config.js`. Keep `blob` and `fade-in` exactly as they are (AC4).

```js
keyframes: {
  // ...existing blob, fade-in unchanged
  'congrats-in': {
    '0%':   { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
    '60%':  { opacity: '1' },
    '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
  },
  'congrats-fade': {               // reduced motion: opacity only, no transform
    '0%':   { opacity: '0' },
    '100%': { opacity: '1' },
  },
  'icon-pop': {
    '0%':   { opacity: '0', transform: 'scale(0.6)' },
    '60%':  { opacity: '1', transform: 'scale(1.12)' },
    '100%': { opacity: '1', transform: 'scale(1)' },
  },
  'shimmer-sweep': {
    '0%':   { opacity: '0', transform: 'translateX(-100%)' },
    '30%':  { opacity: '1' },
    '100%': { opacity: '0', transform: 'translateX(100%)' },
  },
},
animation: {
  // ...existing blob, fade-in unchanged
  'congrats-in':   'congrats-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both',
  'congrats-fade': 'congrats-fade 300ms ease-out both',
  'icon-pop':      'icon-pop 600ms cubic-bezier(0.22, 1, 0.36, 1) 150ms both',
  'shimmer-sweep': 'shimmer-sweep 1000ms ease-in-out 400ms both',
},
```

Timing summary (all iteration-count 1, fill-mode `both`):

| Animation | Element | Delay | Duration | Ends at | Easing | Properties |
|-----------|---------|-------|----------|---------|--------|------------|
| `congrats-in` | inner card | 0 | 520 ms | 520 ms | cubic-bezier(0.22,1,0.36,1) (ease-out-quint-like) | opacity, transform |
| `icon-pop` | icon svg | 150 ms | 600 ms | 750 ms | same ease-out | opacity, transform |
| `shimmer-sweep` | shimmer layer | 400 ms | 1000 ms | 1400 ms | ease-in-out | opacity, transform |
| `congrats-fade` | inner card (reduced) | 0 | 300 ms | 300 ms | ease-out | opacity |

Notes:
- Fill-mode `both` keeps the icon and shimmer in their 0% state during their delay (icon invisible, shimmer off-canvas) and in the 100% state afterwards (shimmer at opacity 0). No class removal or timers needed.
- Delays live inside the `animation` shorthand, so no arbitrary `[animation-delay:...]` classes are needed.
- Shimmer peak: gradient `via-white/10` at layer opacity 1, a single pass: one luminance change, far below 3 flashes/s (AC6).
- Entrance within the 400-600 ms range required by AC1; ease-out family.

## 4. App.jsx (WI-2; AC3, AC4)

```js
import { useCallback, useEffect, useRef, useState } from 'react';

const noticeSeq = useRef(0);

/**
 * @param {string} message
 * @param {{ variant?: 'congrats' }} [opts]
 */
const notifySuccess = useCallback(
  (message, opts = {}) =>
    setNotice({ type: 'success', message, variant: opts.variant, id: ++noticeSeq.current }),
  [],
);
```

- `notifyError` unchanged (no `variant`, no `id`; not needed because only congrats uses the id as a key).
- `run(action, { success })` keeps calling `notifySuccess(success)`; `opts` defaults to `{}` so `variant` is `undefined` (AC4).
- `notifySuccess` stays a stable `useCallback` (empty deps; ref mutation needs no deps).

Notice shape (informal type):

```ts
type Notice =
  | { type: 'error'; message: string }
  | { type: 'success'; message: string; variant?: 'congrats'; id: number };
```

## 5. ScheduleView.jsx (WI-3; AC1, AC4, AC6)

Only the congrats call (currently line 75) changes:

```js
notifySuccess?.('Congratulations — you finished all tasks for today!', { variant: 'congrats' });
```

Eligibility logic (TIME-26) and message text unchanged (AC6).

## 6. AlertBanner.jsx (WI-4; AC1-AC8)

Signature unchanged: `export default function AlertBanner({ notice, onDismiss })`.

Rules:
1. Call `usePrefersReducedMotion()` at the top, before `if (!notice) return null` (rules of hooks; also, since `AlertBanner` is always mounted by `App`, the hook subscribes at app start so its value is already correct when the congrats notice first appears, avoiding a one-frame motion flash for reduced-motion users).
2. `const isCongrats = notice.type === 'success' && notice.variant === 'congrats';`
3. Outer wrapper is the stable live region: `role`, `no-print`, `mb-4`. Not keyed.
4. Inner card carries all existing visual classes; non-congrats keeps `animate-fade-in`; congrats adds `relative overflow-hidden` plus the entrance class; `key={isCongrats ? `congrats-${notice.id}` : 'notice'}`.
5. Class strings are complete literals (Tailwind JIT must see them).
6. The icon stays a bare lucide `<svg>` (same DOM as today); the animation class is added to its `className` only for congrats.

Reference structure:

```jsx
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js';

const BASE = 'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-xl';
const TONE_ERROR = 'border-rose-400/30 bg-rose-500/10 text-rose-200';
const TONE_SUCCESS = 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200';
const ENTER_CONGRATS = 'relative overflow-hidden animate-congrats-in motion-reduce:animate-congrats-fade';
const ENTER_CONGRATS_REDUCED = 'relative overflow-hidden animate-congrats-fade';
const ICON_BASE = 'mt-0.5 shrink-0';
const ICON_CONGRATS = 'relative mt-0.5 shrink-0 animate-icon-pop motion-reduce:animate-none';

export default function AlertBanner({ notice, onDismiss }) {
  const prefersReduced = usePrefersReducedMotion();
  if (!notice) return null;

  const isError = notice.type === 'error';
  const isCongrats = !isError && notice.variant === 'congrats';
  const animated = isCongrats && !prefersReduced;
  const tone = isError ? TONE_ERROR : TONE_SUCCESS;
  const enter = isCongrats ? (prefersReduced ? ENTER_CONGRATS_REDUCED : ENTER_CONGRATS) : 'animate-fade-in';
  const Icon = isError ? AlertTriangle : CheckCircle2;

  return (
    <div role={isError ? 'alert' : 'status'} className="no-print mb-4">
      <div key={isCongrats ? `congrats-${notice.id}` : 'notice'} className={`${BASE} ${tone} ${enter}`}>
        {animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer-sweep motion-reduce:hidden"
          />
        )}
        <Icon size={18} aria-hidden="true" className={animated ? ICON_CONGRATS : ICON_BASE} />
        <p className={isCongrats ? 'relative flex-1' : 'flex-1'}>{notice.message}</p>
        <button
          type="button"
          aria-label="Dismiss message"
          onClick={onDismiss}
          className={`rounded-md p-1 transition-colors hover:bg-white/10${isCongrats ? ' relative' : ''}`}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
```

Notes for the developer:
- `relative` on icon/text/button is applied only for congrats so they stack above the absolutely positioned shimmer (text contrast, AC6); non-congrats markup classes stay byte-identical to today apart from the wrapper split (AC4).
- `transform` on the inner card during `congrats-in` creates a stacking context only while animating; `backdrop-blur-xl` still applies (verify visually in WI-6).
- Do not add `onAnimationEnd` handlers, timers or state; nothing to clean up on dismiss (AC8).
- Do not change `usePrefersReducedMotion.js`.

### Validation rules

| Input | Rule | Behaviour on violation |
|-------|------|------------------------|
| `notice` | `null`/`undefined` -> render nothing | n/a |
| `notice.variant` | only `'congrats'` recognised; other or missing -> default success style | falls back to existing look (AC4) |
| `notice.variant` on an error | ignored (`isCongrats` requires non-error) | error look unchanged |
| `notice.id` | number; if missing on a congrats notice the key is `congrats-undefined` - still renders, replay may not restart | defensive only; App always sets it |

### Error responses

No new error paths. API errors during toggle keep using `notifyError` -> `role="alert"` banner that replaces any congrats banner (key/class change, no stuck state).

## 7. Reduced-motion behaviour (AC5; human-approved: opacity-only fade)

| Condition | Card | Icon | Shimmer |
|-----------|------|------|---------|
| Hook false, CSS no-preference | `congrats-in` 520 ms | `icon-pop` | rendered, one sweep |
| Hook true | `congrats-fade` 300 ms, opacity only | static | not rendered |
| Hook false but CSS `reduce` (theoretical first paint before hook effect) | `motion-reduce:animate-congrats-fade` overrides | `motion-reduce:animate-none` | `motion-reduce:hidden` |
| Setting toggled while banner visible | re-render; class switch may restart the card as an opacity-only fade (acceptable, no movement) | icon becomes static | removed |
| Setting toggled, next display | follows the new value | | |

Final state is always opacity 1, no transform: message fully visible.

## 8. Sequence diagrams

### 8.1 Show and replay (AC1, AC2, AC3)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant SV as ScheduleView
  participant APP as App
  participant AB as AlertBanner
  participant DOM as Browser CSS
  U->>SV: check last task
  SV->>APP: notifySuccess(msg, {variant:'congrats'})
  APP->>AB: notice {id:5, variant:'congrats'}
  AB->>DOM: mount card key=congrats-5
  DOM-->>U: 0-520ms card in, 150-750ms icon pop, 400-1400ms shimmer
  U->>SV: uncheck task (no notice change, banner stays static)
  U->>SV: re-check task
  SV->>APP: notifySuccess(msg, {variant:'congrats'})
  APP->>AB: notice {id:6}
  AB->>DOM: key congrats-5 -> congrats-6, unmount + mount card (wrapper stays)
  DOM-->>U: animations replay, live region announces
```

### 8.2 Dismiss mid-animation and replacement (AC8)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant AB as AlertBanner
  participant APP as App
  U->>AB: click Dismiss (t=300ms, still animating)
  AB->>APP: onDismiss()
  APP->>APP: setNotice(null)
  APP->>AB: notice=null -> return null (node removed, animations end)
  Note over AB: no timers or listeners to clean up
  APP->>AB: later notifyError(err) -> error banner with animate-fade-in as before
```

### 8.3 Reduced motion (AC5)

```mermaid
sequenceDiagram
  autonumber
  participant MQ as matchMedia
  participant AB as AlertBanner
  participant DOM as Browser CSS
  MQ-->>AB: matches=true (subscribed since app mount)
  AB->>DOM: card animate-congrats-fade, no shimmer, static icon
  DOM-->>DOM: opacity 0 -> 1 over 300ms, no transform
  MQ-->>AB: change event matches=false
  AB->>AB: re-render; next display uses full animation
```

## 9. Traceability matrix

| Design element | WI | AC |
|----------------|----|----|
| `congrats-in` keyframe | WI-1, WI-4 | AC1, AC7 |
| `icon-pop`, `shimmer-sweep` | WI-1, WI-4 | AC2, AC6, AC7 |
| `congrats-fade` + hook branch + `motion-reduce:` variants | WI-1, WI-4 | AC5 |
| `notice.id` + keyed inner card | WI-2, WI-4 | AC3, AC8 |
| `variant: 'congrats'` | WI-2, WI-3, WI-4 | AC1, AC4 |
| Stable `role` wrapper, `aria-hidden` decorations, unchanged text/button | WI-4 | AC6 |
| `no-print` on wrapper | WI-4 | AC8 |
| No new deps, no API/DB change | all | AC7 |
| Rebuilt `public` assets | WI-5 | all |
| Manual checks | WI-6 | all |
