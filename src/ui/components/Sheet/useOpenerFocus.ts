import { useDidUpdate } from '@mantine/hooks';
import { useRef } from 'react';

/** After the focus trap of the sheet below, which takes the focus to its first button when it is on top again. */
const DELAY_MS = 20;

/**
 * Gives the focus back to what opened a sheet. A Drawer cannot do it in a stack: it stops managing the focus as it
 * leaves the stack, before it has given the focus back.
 */
export function useOpenerFocus(opened: boolean) {
  const opener = useRef<Element | null>(null);
  useDidUpdate(() => {
    if (opened) {
      opener.current = document.activeElement;
      return;
    }
    const atClose = document.activeElement;
    const timer = setTimeout(() => {
      const target = opener.current;
      const now = document.activeElement;
      const isLost = !now || now === document.body || now === atClose;
      // Something else may have taken the focus on purpose, such as the title of a new screen.
      const isInSheetBelow = !!now?.closest('[role="dialog"]')?.contains(target);
      if (target instanceof HTMLElement && (isLost || isInSheetBelow)) target.focus({ preventScroll: true });
    }, DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [opened]);
}
