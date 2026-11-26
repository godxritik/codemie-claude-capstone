import { useEffect, useState } from 'react';

/**
 * Web adapter for reduced motion.
 * - Returns true when the user has enabled "Reduce Motion" in their OS/browser.
 * - Safe fallback to false for unsupported environments.
 */
export function usePrefersReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => setPrefersReduced(!!mediaQuery.matches);
    update();

    // `addEventListener` is modern; `addListener` is legacy.
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', update);
      return () => mediaQuery.removeEventListener('change', update);
    }

    if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(update);
      return () => mediaQuery.removeListener(update);
    }

    return undefined;
  }, []);

  return prefersReduced;
}
