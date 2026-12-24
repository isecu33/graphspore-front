import { Drawer, factory, useProps, type DrawerProps, type Factory } from '@mantine/core';
import { useId } from 'react';
import classes from './Sheet.module.css';
import { useOpenerFocus } from './useOpenerFocus';

export interface SheetProps extends Omit<DrawerProps, 'closeButtonProps' | 'stackId' | 'size' | 'returnFocus'> {
  /** Name of the close button. */
  closeLabel: string;
  /** Takes the whole height of the phone. By default the sheet is as high as its content. */
  fullHeight?: boolean;
}
export type SheetFactory = Factory<{
  props: SheetProps;
  ref: HTMLDivElement;
  staticComponents: { Stack: typeof Drawer.Stack };
}>;

/**
 * Panel that rises from the bottom. Sheets can open other sheets: inside Sheet.Stack only the last one shows and
 * Escape closes that one alone.
 */
export const Sheet = factory<SheetFactory>((_props) => {
  const { closeLabel, fullHeight, classNames, ...others } = useProps('Sheet', null, _props);
  useOpenerFocus(others.opened);
  return (
    <Drawer
      {...others}
      returnFocus={false}
      stackId={useId()}
      closeButtonProps={{ 'aria-label': closeLabel }}
      classNames={fullHeight ? { content: classes.fullHeight, body: classes.fullBody } : classNames}
    />
  );
});
Sheet.displayName = 'Sheet';
Sheet.Stack = Drawer.Stack;
