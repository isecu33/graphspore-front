import {
  Box,
  factory,
  UnstyledButton,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './BottomNav.module.css';

export interface BottomNavItem {
  id: string;
  label: ReactNode;
  icon: ReactNode;
}
export interface BottomNavProps extends BoxProps, StylesApiProps<BottomNavFactory>, ElementProps<'nav', 'onChange'> {
  items: readonly BottomNavItem[];
  /** Id of the page that is open. */
  value: string | null;
  onChange: (id: string) => void;
}
export type BottomNavFactory = Factory<{
  props: BottomNavProps;
  ref: HTMLElement;
  stylesNames: 'root' | 'item';
}>;

/** Main places of the app, for the thumb. */
export const BottomNav = factory<BottomNavFactory>((_props) => {
  const props = useProps('BottomNav', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, items, value, onChange, ...others } = props;
  const getStyles = useStyles<BottomNavFactory>({
    name: 'BottomNav',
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
    <Box component="nav" {...getStyles('root')} {...others}>
      {items.map((item) => (
        <UnstyledButton
          key={item.id}
          aria-current={item.id === value ? 'page' : undefined}
          onClick={() => {
            onChange(item.id);
          }}
          {...getStyles('item')}
        >
          {item.icon}
          <span>{item.label}</span>
        </UnstyledButton>
      ))}
    </Box>
  );
});
BottomNav.displayName = 'BottomNav';
BottomNav.classes = classes;
