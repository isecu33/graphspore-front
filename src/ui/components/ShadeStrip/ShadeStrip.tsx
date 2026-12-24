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
import classes from './ShadeStrip.module.css';

export interface ShadeStripProps extends BoxProps, StylesApiProps<ShadeStripFactory>, ElementProps<'div'> {
  /** CSS backgrounds, in the order to show them. */
  shades: readonly string[];
  /** What the colours are, for screen readers. */
  label: string;
}
export type ShadeStripFactory = Factory<{
  props: ShadeStripProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'shade';
}>;

/** Range of colours side by side without gaps, as one picture. */
export const ShadeStrip = factory<ShadeStripFactory>((_props) => {
  const props = useProps('ShadeStrip', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, shades, label, ...others } = props;
  const getStyles = useStyles<ShadeStripFactory>({
    name: 'ShadeStrip',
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
  if (!shades.length) return null;
  return (
    <Box role="img" aria-label={label} {...getStyles('root')} {...others}>
      {shades.map((background, index) => (
        <span key={index} {...getStyles('shade', { style: { background } })} />
      ))}
    </Box>
  );
});
ShadeStrip.displayName = 'ShadeStrip';
ShadeStrip.classes = classes;
