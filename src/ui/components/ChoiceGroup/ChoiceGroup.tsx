import {
  createVarsResolver,
  factory,
  Radio,
  useProps,
  useStyles,
  type Factory,
  type RadioGroupProps,
  type StylesApiProps,
} from '@mantine/core';
import classes from './ChoiceGroup.module.css';

export interface ChoiceGroupProps
  extends
    Omit<RadioGroupProps, 'classNames' | 'styles' | 'vars' | 'variant' | 'attributes'>,
    StylesApiProps<ChoiceGroupFactory> {
  /** Cards side by side. */
  columns?: number;
}
export type ChoiceGroupFactory = Factory<{
  props: ChoiceGroupProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'grid';
  vars: { grid: '--choice-columns' };
}>;

const defaultProps = { columns: 2 } satisfies Partial<ChoiceGroupProps>;
const varsResolver = createVarsResolver<ChoiceGroupFactory>((_, { columns }) => ({
  grid: { '--choice-columns': String(columns) },
}));

/** Any number of ChoiceCard, of which one can be chosen. */
export const ChoiceGroup = factory<ChoiceGroupFactory>((_props) => {
  const props = useProps('ChoiceGroup', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    columns: _columns,
    children,
    ...others
  } = props;
  const getStyles = useStyles<ChoiceGroupFactory>({
    name: 'ChoiceGroup',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
    attributes,
  });
  return (
    <Radio.Group {...getStyles('root')} {...others}>
      <div {...getStyles('grid')}>{children}</div>
    </Radio.Group>
  );
});
ChoiceGroup.displayName = 'ChoiceGroup';
ChoiceGroup.classes = classes;
ChoiceGroup.varsResolver = varsResolver;
