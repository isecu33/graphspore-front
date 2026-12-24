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
import classes from './ColumnStrip.module.css';

export interface ComparedColumn {
  id: string;
  /** One cell for each row, always as many. The cells of one row start at the same height. */
  cells: readonly ReactNode[];
}
export interface ColumnStripProps extends BoxProps, StylesApiProps<ColumnStripFactory>, ElementProps<'div'> {
  columns: readonly ComparedColumn[];
}
export type ColumnStripFactory = Factory<{
  props: ColumnStripProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'column' | 'cell';
}>;

/** Any number of things side by side, two in sight on a phone and the others by swiping. */
export const ColumnStrip = factory<ColumnStripFactory>((_props) => {
  const props = useProps('ColumnStrip', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, columns, mod, ...others } = props;
  const getStyles = useStyles<ColumnStripFactory>({
    name: 'ColumnStrip',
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
    <Box mod={[{ scrolls: columns.length > 2 }, mod]} {...getStyles('root')} {...others}>
      {columns.map(({ id, cells }) => (
        <div key={id} {...getStyles('column', { style: { gridRow: `span ${cells.length}` } })}>
          {cells.map((cell, index) => (
            <div key={index} {...getStyles('cell')}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </Box>
  );
});
ColumnStrip.displayName = 'ColumnStrip';
ColumnStrip.classes = classes;
