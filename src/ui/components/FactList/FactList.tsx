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
import classes from './FactList.module.css';

/** `match` fits, `partial` may fit, `conflict` does not. */
export type FactState = 'match' | 'partial' | 'conflict';
export interface Fact {
  id: string;
  label: ReactNode;
  /** A word that makes this fact stand out among the others. */
  tag?: ReactNode;
  /** What was found. */
  value?: ReactNode;
  /** Smaller lines under the value. */
  notes?: readonly ReactNode[];
  state?: FactState;
  /** The state in words. Colour alone does not say it. */
  stateLabel?: ReactNode;
}
export interface FactListProps extends BoxProps, StylesApiProps<FactListFactory>, ElementProps<'dl'> {
  facts: readonly Fact[];
}
export type FactListFactory = Factory<{
  props: FactListProps;
  ref: HTMLDListElement;
  stylesNames: 'root' | 'row' | 'label' | 'state' | 'details' | 'value' | 'note';
}>;

export const FactList = factory<FactListFactory>((_props) => {
  const props = useProps('FactList', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, facts, ...others } = props;
  const getStyles = useStyles<FactListFactory>({
    name: 'FactList',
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
    <Box component="dl" {...getStyles('root')} {...others}>
      {facts.map((fact) => (
        <div key={fact.id} data-state={fact.state} {...getStyles('row')}>
          <dt {...getStyles('label')}>
            {fact.label}
            {fact.tag && <> {fact.tag}</>}
            {fact.stateLabel && <span {...getStyles('state')}>{fact.stateLabel}</span>}
          </dt>
          <dd {...getStyles('details')}>
            {fact.value && <span {...getStyles('value')}>{fact.value}</span>}
            {fact.notes?.map((note, index) => (
              <span key={index} {...getStyles('note')}>
                {note}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </Box>
  );
});
FactList.displayName = 'FactList';
FactList.classes = classes;
