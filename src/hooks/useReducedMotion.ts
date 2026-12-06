import { useEffect, useState } from 'react';
import { useUIStore } from '../store/useUIStore';

export function useReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(false);
  const { reducedMotion, setReducedMotion } = useUIStore();

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mediaQuery.matches);
    setReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReduced(event.matches);
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [setReducedMotion]);

  return prefersReduced || reducedMotion;
}

export function useAnimationDuration(normalMs: number, reducedMs = 0): number {
  const reduced = useReducedMotion();
  return reduced ? reducedMs : normalMs;
}