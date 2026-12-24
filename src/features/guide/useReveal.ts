import { useReducedMotion } from '@mantine/hooks';
import { useCallback, useRef } from 'react';

/** True when the end of an element is on the screen and not behind the bars at the bottom. */
function endsInView(element: HTMLElement): boolean {
  const { bottom } = element.getBoundingClientRect();
  const bars = Number.parseFloat(getComputedStyle(element).scrollMarginBottom) || 0;
  return bottom >= 0 && bottom <= window.innerHeight - bars;
}

/** Brings something that must be read into view. */
export function useReveal<Element extends HTMLElement>() {
  const ref = useRef<Element>(null);
  const isCalm = useReducedMotion();
  const reveal = useCallback(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
  }, [isCalm]);
  /** Moves to it when it is out of sight. Says whether it had to. */
  const revealIfHidden = useCallback(() => {
    if (!ref.current || endsInView(ref.current)) return false;
    reveal();
    ref.current.focus({ preventScroll: true });
    return true;
  }, [reveal]);
  return { ref, reveal, revealIfHidden };
}
