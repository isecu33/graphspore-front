import {
  factory,
  UnstyledButton,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import classes from './RowButton.module.css';

export interface RowButtonProps extends BoxProps, StylesApiProps<RowButtonFactory>, ElementProps<'button'> {
  label: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
}
export type RowButtonFactory = Factory<{
  props: RowButtonProps;
  ref: HTMLButtonElement;
  stylesNames: 'root' | 'label' | 'description' | 'icon';
}>;

const ICON_SIZE = 20;

/** A row that opens something: two lines of text and an arrow. */
export const RowButton = factory<RowButtonFactory>((_props) => {
  const props = useProps('RowButton', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, label, description, ...others } = props;
  const getStyles = useStyles<RowButtonFactory>({
    name: 'RowButton',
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
    <UnstyledButton {...getStyles('root')} {...others}>
      <span>
        <span {...getStyles('label')}>{label}</span>{' '}
        {/* The space keeps the two lines apart in the name of the button. */}
        {description && <span {...getStyles('description')}>{description}</span>}
      </span>
      <IconChevronRight size={ICON_SIZE} aria-hidden {...getStyles('icon')} />
    </UnstyledButton>
  );
});
RowButton.displayName = 'RowButton';
RowButton.classes = classes;
