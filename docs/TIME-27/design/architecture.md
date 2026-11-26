# Architecture - TIME-27 Animate congratulations message

Sources: `docs/TIME-27/ticket.md`, `docs/TIME-27/analysis/requirements.md` (AC1-AC8, T1-T3), `docs/TIME-27/plan/implementation-plan.md` (WI-1..WI-7).
Confluence: pending sync (no Confluence MCP server available in this session). Jira: TIME-27 (Story).

## 1. Context

TIME-26 added a congratulations notice that `ScheduleView` raises through `notifySuccess` when the last incomplete task of the day is checked. It currently renders with the shared `animate-fade-in` (0.2 s) like every other notice. TIME-27 gives that one notice a subtle, one-time celebratory animation, honouring reduced motion. This is a presentation-only change inside the React frontend.

```mermaid
flowchart LR
  User((User)) -->|checks last task| Browser
  subgraph Browser[Browser - React SPA timetable-app/frontend]
    SV[ScheduleView.jsx] -->|notifySuccess msg, variant congrats| APP[App.jsx notice state]
    APP -->|notice id,type,message,variant| AB[AlertBanner.jsx]
    HOOK[usePrefersReducedMotion.js] --> AB
    TW[tailwind.config.js keyframes] -.compiled CSS.-> AB
  end
  Browser -->|PATCH /api/entries/:id unchanged| API[(Node server + node:sqlite)]
  OS[OS / browser setting prefers-reduced-motion] --> HOOK
```

Traceability: SV change = WI-3 (AC1, AC4); APP change = WI-2 (AC3, AC4); AB change = WI-4 (AC1-AC8); TW = WI-1 (AC1, AC2, AC5, AC7); HOOK reused unchanged (AC5).

## 2. Component diagram

```mermaid
flowchart TB
  subgraph App.jsx
    S[notice state] 
    SEQ[noticeSeq useRef counter - NEW]
    NS[notifySuccess message, opts - EXTENDED]
    NE[notifyError - unchanged]
    NS --> SEQ --> S
    NE --> S
  end
  subgraph ScheduleView.jsx
    TD[handleToggleDone] -->|"variant: 'congrats' - NEW arg"| NS
  end
  subgraph AlertBanner.jsx
    W[outer wrapper: role, no-print, mb-4 - stable]
    K[inner keyed card key=notice.id]
    I[icon span - icon-pop]
    SH[shimmer layer aria-hidden - NEW]
    T[message text + dismiss button - unchanged]
    W --> K --> I & SH & T
  end
  RM[usePrefersReducedMotion - reused] --> K
  S --> W
```

## 3. Technology choices

| Choice | Reason | Trace |
|--------|--------|-------|
| Tailwind `theme.extend.keyframes/animation` (CSS keyframes) | Already used for `fade-in` and `blob`; zero runtime cost; compositor-friendly | WI-1, AC1, AC2, AC7 |
| Animate `transform` and `opacity` only | No layout/paint thrash; no layout shift | AC7 |
| React `key={notice.id}` remount to replay | CSS animations restart on element mount; no JS timers needed | WI-2, WI-4, AC3, AC8 |
| Existing `usePrefersReducedMotion` hook + Tailwind `motion-reduce:` variants | Hook reacts to runtime changes; CSS variant is a fallback for the first paint | WI-4, AC5 |
| lucide-react `CheckCircle2` (already a dependency) | No new icons/deps | AC7 |

Rejected: framer-motion / react-spring / canvas-confetti (new heavy dependency, violates AC7 and "subtle only"); JS-driven `requestAnimationFrame` animation (more code, cleanup risk, AC8); Web Animations API (works, but inconsistent with existing Tailwind approach).

## 4. Constraints

- Node >= 22.5 and `node:sqlite` backend: unaffected; no server code touched.
- No API changes, no DB schema/migration changes.
- No new npm dependencies (dependencies and devDependencies in `timetable-app/frontend/package.json` stay identical) (AC7).
- Tailwind 3.4.x JIT: every animation class must appear as a complete literal string in source (no string concatenation of class fragments) so it is generated.
- All animations finite (`iteration-count: 1`), no loops (AC2); at most one shimmer sweep, well under 3 flashes/s (AC6).
- Other notices (`success` without variant, `error`) must render and animate exactly as before (AC4).
- Banner hidden in print via existing `.no-print` (AC8).
- Built assets in `timetable-app/public` are rebuilt if tracked (WI-5).

## 5. Deviations from existing structure

One minor structural change: `AlertBanner` splits its single `div` into a stable outer wrapper (holds `role`, `no-print`, `mb-4`) and an inner card (holds the visual classes and the `key`). Justification: remounting the element that carries `role="status"` on replay could make some screen readers miss the announcement of a re-shown message; keeping the live region stable while only the visual card remounts preserves AC6 while enabling AC3. Visual output for other notices is pixel-identical (same classes moved one level down). See decision D1.
