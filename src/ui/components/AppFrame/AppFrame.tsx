import {
  Box,
  factory,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './AppFrame.module.css';

export interface AppFrameProps extends BoxProps, StylesApiProps<AppFrameFactory>, ElementProps<'div'> {
  /** Stays at the top while the page scrolls. */
  header?: ReactNode;
  /** Stays at the bottom, above the phone's own controls. */
  navigation?: ReactNode;
}
export type AppFrameFactory = Factory<{
  props: AppFrameProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'header' | 'content' | 'navigation';
}>;

/** The one-column page around every screen. */
export const AppFrame = factory<AppFrameFactory>((_props) => {
  const props = useProps('AppFrame', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    header,
    navigation,
    children,
    mod,
    ...others
  } = props;
  const getStyles = useStyles<AppFrameFactory>({
    name: 'AppFrame',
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
  return (
    <Box mod={[{ 'with-navigation': !!navigation }, mod]} {...getStyles('root')} {...others}>
      {header && <header {...getStyles('header')}>{header}</header>}
      <main {...getStyles('content')}>{children}</main>
      {navigation && <div {...getStyles('navigation')}>{navigation}</div>}
    </Box>
  );
});
AppFrame.displayName = 'AppFrame';
AppFrame.classes = classes;
