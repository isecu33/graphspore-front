import {
  Box,
  factory,
  Title,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import { useResizeObserver } from '@mantine/hooks';
import { useEffect, useRef, type ReactNode } from 'react';
import classes from './ScreenLayout.module.css';

export interface ScreenLayoutProps extends BoxProps, StylesApiProps<ScreenLayoutFactory>, ElementProps<'div', 'title'> {
  /** The only h1 of the screen. It takes the focus when the screen opens, so that screen readers announce it. */
  title?: ReactNode;
  /** Small line above the title. */
  header?: ReactNode;
  /** Buttons that stay in reach at the bottom while the content scrolls. They never cover what has the focus. */
  actions?: ReactNode;
  /** Change it when the same component shows a new screen: the page goes back to the top. */
  screenKey?: string;
}
export type ScreenLayoutFactory = Factory<{
  props: ScreenLayoutProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'header' | 'title' | 'content' | 'actions';
}>;

export const ScreenLayout = factory<ScreenLayoutFactory>((_props) => {
  const props = useProps('ScreenLayout', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    title,
    header,
    actions,
    screenKey,
    children,
    ...others
  } = props;
  const getStyles = useStyles<ScreenLayoutFactory>({
    name: 'ScreenLayout',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
  });
  const [actionsRef, { height: actionsHeight }] = useResizeObserver<HTMLDivElement>();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // An open sheet keeps the focus and the page behind it stays where it was.
    if (document.querySelector('[role="dialog"]')) return;
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [screenKey]);

  return (
    <Box {...getStyles('root', { style: { '--screen-actions-height': `${actionsHeight}px` } })} {...others}>
      <div key={screenKey} {...getStyles('content')}>
        {header && <div {...getStyles('header')}>{header}</div>}
        {title && (
          <Title order={1} ref={titleRef} tabIndex={-1} {...getStyles('title')}>
            {title}
          </Title>
        )}
        {children}
      </div>
      {actions && (
        <div ref={actionsRef} {...getStyles('actions')}>
          {actions}
        </div>
      )}
    </Box>
  );
});
ScreenLayout.displayName = 'ScreenLayout';
ScreenLayout.classes = classes;
