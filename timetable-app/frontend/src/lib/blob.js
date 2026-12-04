// Random organic "blob" helpers for the cursor glow (TIME-28).

const between = (rng, min, max) => min + rng() * (max - min);

/**
 * Returns a CSS `border-radius` value with 8 independent percentages
 * (horizontal radii / vertical radii). Each stays within 30%-70% so the shape
 * is always a rounded, irregular blob and never collapses into a sliver.
 */
export function randomBlobRadius(rng = Math.random) {
  const pct = () => `${Math.round(between(rng, 30, 70))}%`;
  const h = [pct(), pct(), pct(), pct()].join(' ');
  const v = [pct(), pct(), pct(), pct()].join(' ');
  return `${h} / ${v}`;
}

/** Random rotation in degrees (-60..60) and scale (0.85..1.15). */
export function randomBlobTransform(rng = Math.random) {
  return {
    rotateDeg: Math.round(between(rng, -60, 60)),
    scale: Number(between(rng, 0.85, 1.15).toFixed(2)),
  };
}
