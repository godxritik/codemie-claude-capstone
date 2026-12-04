// Pure helpers for the cursor glow (TIME-28). No DOM or React access.

const GLOW_RGB = Object.freeze({
  purple: '168 85 247', // #a855f7, default
  teal: '118 171 174', // #76ABAE, brand colour
});

export const DEFAULT_GLOW_COLOR = 'purple';

/**
 * Resolves a glow colour name to an "r g b" triplet. Only `purple` and `teal`
 * are allowed (exact, own keys); anything else falls back to purple so the
 * component never receives an invalid CSS value.
 */
export function resolveGlowRgb(color) {
  if (typeof color === 'string' && Object.hasOwn(GLOW_RGB, color)) return GLOW_RGB[color];
  return GLOW_RGB[DEFAULT_GLOW_COLOR];
}

/**
 * Frame-rate independent lerp step. `frames` is the elapsed time expressed in
 * 60 Hz frames (clamping is the caller's job).
 */
export function lerpStep(current, target, smoothing, frames) {
  const k = 1 - (1 - smoothing) ** frames;
  return current + (target - current) * k;
}
