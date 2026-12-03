import { useEffect, useMemo, useRef, useState } from 'react';
import { randomBlobRadius, randomBlobTransform } from '../lib/blob.js';
import { DEFAULT_GLOW_COLOR, lerpStep, resolveGlowRgb } from '../lib/glow.js';

// Must match the opacity transition duration in index.css (#cursor-glow).
const FADE_MS = 450;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Cursor glow effect (TIME-28).
 *
 * - Follows pointer smoothly using rAF + frame-rate independent lerp
 * - Becomes visible while moving
 * - Fades out on idle + on leaving the window / blur
 * - Disabled when prefers-reduced-motion is enabled
 * - `color` is 'purple' (default) or 'teal'; any other value falls back to purple
 */
export default function CursorGlow({
  enabled = true,
  color = DEFAULT_GLOW_COLOR,
  sizePx = 550,
  blurPx = 80,
  baseOpacity = 0.38,
  smoothing = 0.14,
  morphIntervalMs = 1800,
  idleTimeoutMs = 2000,
  disableOnReducedMotion = true,
} = {}) {
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  const resolvedRgb = useMemo(() => resolveGlowRgb(color), [color]);

  const elRef = useRef(null);
  const blobRef = useRef(null);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  const posRef = useRef({
    hasPosition: false,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  const activeRef = useRef(false);
  const idleTimerRef = useRef(0);
  const fadeOutAtRef = useRef(0);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mql.matches);

    // Safari < 14 uses addListener/removeListener.
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }

    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, []);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    el.style.setProperty('--cursor-glow-rgb', resolvedRgb);
    el.style.setProperty('--cursor-glow-size', `${sizePx}px`);
    el.style.setProperty('--cursor-glow-blur', `${blurPx}px`);
    el.style.setProperty('--cursor-glow-opacity', `${baseOpacity}`);
  }, [resolvedRgb, sizePx, blurPx, baseOpacity]);

  useEffect(() => {
    if (!enabled) return undefined;
    if (disableOnReducedMotion && reducedMotion) return undefined;

    const el = elRef.current;
    if (!el) return undefined;

    const clearIdle = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = 0;
    };

    const startLoop = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      lastFrameRef.current = performance.now();
      const tick = () => {
        const { hasPosition, x, y, targetX, targetY } = posRef.current;

        const now = performance.now();
        // Normalise to 60fps so the follow speed feels identical on 60/120/144Hz.
        const frames = Math.min((now - lastFrameRef.current) / (1000 / 60), 4);
        lastFrameRef.current = now;

        if (hasPosition) {
          const nx = lerpStep(x, targetX, smoothing, frames);
          const ny = lerpStep(y, targetY, smoothing, frames);
          posRef.current.x = nx;
          posRef.current.y = ny;
          // Keep updates GPU-friendly.
          const half = sizePx / 2;
          el.style.transform = `translate3d(${nx - half}px, ${ny - half}px, 0)`;
        }

        if (!activeRef.current) {
          const elapsed = now - fadeOutAtRef.current;
          // Stop after the CSS opacity transition should have finished.
          if (elapsed > FADE_MS + 50) {
            runningRef.current = false;
            rafRef.current = 0;
            return;
          }
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const fadeOut = () => {
      activeRef.current = false;
      fadeOutAtRef.current = performance.now();
      el.style.opacity = '0';
      startLoop();
    };

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      const { clientX, clientY } = event;

      if (!posRef.current.hasPosition) {
        posRef.current.hasPosition = true;
        posRef.current.x = clientX;
        posRef.current.y = clientY;
      }

      posRef.current.targetX = clientX;
      posRef.current.targetY = clientY;

      activeRef.current = true;
      el.style.opacity = String(baseOpacity);
      clearIdle();
      idleTimerRef.current = window.setTimeout(() => {
        fadeOut();
      }, idleTimeoutMs);

      startLoop();
    };

    // Shared by viewport leave and window blur. fadeOut is idempotent, so
    // mouseleave and pointerout both firing for the same exit is harmless.
    const onLeave = () => {
      clearIdle();
      fadeOut();
    };

    // pointerout bubbles for every element change; relatedTarget is null only
    // when the pointer has left the document.
    const onPointerOut = (event) => {
      if (event.relatedTarget === null) onLeave();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        clearIdle();
        fadeOut();
      }
    };

    // Random organic shape: pick a new blob every interval while visible; the
    // CSS transitions on border-radius/rotate/scale morph smoothly between them.
    const blob = blobRef.current;
    const reshape = () => {
      if (!blob) return;
      const { rotateDeg, scale } = randomBlobTransform();
      blob.style.borderRadius = randomBlobRadius();
      blob.style.rotate = `${rotateDeg}deg`;
      blob.style.scale = String(scale);
    };
    reshape();
    const morphTimer = window.setInterval(() => {
      if (activeRef.current) reshape();
    }, morphIntervalMs);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    const root = document.documentElement;
    root.addEventListener('mouseleave', onLeave);
    document.addEventListener('pointerout', onPointerOut);
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearIdle();
      window.clearInterval(morphTimer);
      activeRef.current = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      runningRef.current = false;
    };
  }, [enabled, reducedMotion, disableOnReducedMotion, smoothing, sizePx, baseOpacity, idleTimeoutMs, morphIntervalMs]);

  if (!enabled) return null;
  if (disableOnReducedMotion && reducedMotion) return null;

  return (
    <div id="cursor-glow" ref={elRef} aria-hidden="true" className="no-print">
      <div className="cursor-glow-blob" ref={blobRef} />
    </div>
  );
}
