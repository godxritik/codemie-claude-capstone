# Draft Design — TIME-28 Cursor Glow Effect

## 0) File access note (blocking)
- Attempted to locate and read: `docs/TIME-28/requirements.md`
- Repository/file tools are not available in this environment, so I cannot actually open or verify the contents of requirements.md.
- The design below is therefore based solely on the previously stated requirements for TIME-28 (cursor glow effect; smooth follow; purple or teal; modern/engaging). If requirements.md differs, this design must be reconciled.

## 1) Goals and scope

### 1.1 Goals
- Render a modern, engaging “glow” visual that follows the cursor/pointer position.
- Motion must be smooth (smoothing/lerp rather than snapping).
- Color must be purple or teal.

### 1.2 In scope
- Client-side cursor glow overlay rendered on top of the UI.
- Configurable color selection (purple/teal) via a simple configuration flag.
- Defined behavior for enter/leave viewport and reduced-motion preference.

### 1.3 Out of scope (unless requirements.md states otherwise)
- Touch-only “finger glow” interactions (can be added later).
- Per-page CMS configuration UI.
- Analytics.

## 2) System context
- This is a front-end UI effect. No backend services required.
- Runs in the user’s browser (or equivalent client runtime if this is a desktop webview).

## 3) Architecture overview

### 3.1 Components

**A) CursorGlowController (logic)**
- Responsibilities:
  - Subscribe/unsubscribe to pointer events.
  - Track target pointer coordinates.
  - Drive animation loop (`requestAnimationFrame`) to interpolate current glow position toward target.
  - Manage visibility (hide on `pointerleave`/`blur`; show on `pointerenter`).
  - Respect `prefers-reduced-motion`.

**B) CursorGlowRenderer (view)**
- Responsibilities:
  - Provide a single DOM element (or canvas) positioned fixed over the viewport.
  - Apply CSS styles for blur/glow, color, size, opacity.
  - Update element transform efficiently (`translate3d`) to avoid layout thrash.

**C) CursorGlowConfig (configuration)**
- Responsibilities:
  - Define allowed colors: `purple | teal`.
  - Define sizing/opacity parameters (constants) and smoothing factor.

### 3.2 Rendering approach (recommended)
- DOM + CSS (single fixed-position div) rather than canvas.
- Rationale:
  - Minimal complexity.
  - Easy theming via CSS variables.
  - Efficient if updates only change transform/opacity.

## 4) Detailed design

### 4.1 Data model / state
- `targetX`, `targetY`: latest pointer coordinates relative to viewport.
- `currentX`, `currentY`: interpolated position used to render.
- `visible`: boolean.
- `rafId`: `requestAnimationFrame` id.
- `reducedMotion`: boolean derived from `matchMedia('(prefers-reduced-motion: reduce)')`.

### 4.2 Event handling
- Use Pointer Events for broad device support:
  - `pointermove`: update `targetX`/`targetY`.
  - `pointerenter` (or `mouseenter` on `documentElement`): set `visible = true`.
  - `pointerleave`: set `visible = false` (and optionally fade out).
  - `window blur`: set `visible = false`.

### 4.3 Smoothing algorithm
- If reduced motion:
  - Set `currentX`/`currentY` directly to target on each `pointermove`; no RAF loop required.
- Else:
  - Run RAF loop while visible.
  - Each frame:
    - `dx = targetX - currentX; dy = targetY - currentY`
    - `currentX += dx * alpha`
    - `currentY += dy * alpha`
  - `alpha`: smoothing factor, e.g., `0.15–0.25` (configurable constant).
  - Stop RAF loop when not visible.

### 4.4 Visual styling (modern glow)
- Single element:
  - `position: fixed; left: 0; top: 0;`
  - `width/height`: base size (e.g., `220px`) to create a halo
  - `border-radius: 999px`
  - `pointer-events: none` (must not block UI)
  - `transform: translate3d(currentX - size/2, currentY - size/2, 0)`
  - `background: radial-gradient(...)` to create a soft center and fade edges
  - `filter: blur(20px–40px)` (optional; gradients may suffice)
  - `mix-blend-mode: screen` or `normal` (choose based on app theme; default `normal` to avoid unexpected visuals)
  - `opacity: 0.6–0.9` while active; transition opacity `150–250ms` for fade.

### 4.5 Color configuration
- Define CSS variables for glow color:
  - `--cursor-glow-color`: teal/purple base
  - Optionally: `--cursor-glow-color-strong` for center
- Allowed values:
  - Purple: `#A855F7` or similar
  - Teal: `#14B8A6` or similar
- Exact palette should align with product design system if it exists.

### 4.6 Behavior decisions (explicit)
- When pointer leaves viewport: fade out and stop RAF.
- When pointer re-enters: fade in and resume RAF.
- When pointer is idle: glow remains at last position; opacity remains steady.
  - Optional enhancement: slowly reduce opacity after N seconds idle (not required by stated requirements).

## 5) Public API / integration contract
- Since this is a UI effect, the “API” is an initialization call and configuration object.

### 5.1 Proposed initialization interface
- `CursorGlow.init(options)`
  - `options.color`: `'purple' | 'teal'`
  - `options.enabled`: boolean (default `true`)
  - `options.container`: `HTMLElement | null` (default `document.body`; used only if needed)

### 5.2 CSS contract
- Provide a minimal CSS file or CSS-in-JS module that defines:
  - `.cursor-glow { ... }`
  - CSS variables for color and sizing.

## 6) Security, privacy, and compliance
- No persistent storage required.
- Cursor coordinates are processed client-side only; do not log pointer coordinates.
- Ensure the overlay has `pointer-events: none` to avoid interfering with user interactions.

## 7) Accessibility
- Respect `prefers-reduced-motion`:
  - Disable smoothing animation; optionally reduce blur/opacity.
- Provide a global kill-switch (`config enabled=false`) for accessibility QA.

## 8) Performance considerations
- Use `requestAnimationFrame` (not `setInterval`).
- Update only transform and opacity (compositor-friendly).
- Throttle `pointermove` handling to simply update `targetX`/`targetY`; do not compute heavy work in the event handler.
- Ensure only one glow element exists.

## 9) Observability
- Minimal instrumentation:
  - Optional debug flag to log init/destroy (no pointer data).
- No metrics required unless the product requires it.

## 10) Error handling and resiliency
- If Pointer Events are unavailable, fallback to `mousemove`.
- If initialization is called multiple times, no duplicate listeners: either no-op or reconfigure existing instance.
- On destroy/unmount, remove listeners and DOM node.

## 11) Testing strategy

### 11.1 Unit tests
- Smoothing function: given current/target/alpha, verify new current.
- Reduced motion path: verify that RAF is not used and `current==target`.

### 11.2 Integration/UI tests
- Simulate `pointermove` and verify DOM element transform updates.
- Verify fade out on `pointerleave`.
- Verify `pointer-events: none` to ensure clicks pass through.

### 11.3 Manual QA checklist
- Looks modern on light/dark backgrounds.
- No noticeable lag on typical hardware.
- Reduced motion preference disables smoothing.
- Works in major browsers (Chrome/Edge/Firefox/Safari where applicable).

## 12) Milestones / delivery plan
- M1: Implement DOM/CSS glow element + init/destroy wiring.
- M2: Add smoothing via RAF + reduced-motion handling.
- M3: Add config for purple/teal + design-system color alignment.
- M4: QA pass + performance verification + finalize behavior on leave/enter.

## 13) Alternatives and trade-offs

**Alt A: Canvas-based glow**
- Pros: very flexible visuals, can do complex shaders/particles.
- Cons: more code, more performance risk, harder to integrate with CSS theming.
- Recommendation: Use DOM/CSS unless requirements.md explicitly demands advanced effects.

**Alt B: Pure CSS without RAF (transition on a CSS variable)**
- Pros: minimal JS.
- Cons: less precise smoothing and can lag behind pointer events inconsistently.

## 14) Open items to confirm (if not specified in requirements.md)
- Default color: purple vs teal.
- Blend mode: normal vs screen.
- Whether to fade out on idle.
