import {
  Box,
  createVarsResolver,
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
import classes from './CandidateFan.module.css';

export interface FanItem {
  id: string;
  label: ReactNode;
  /** Small line under the label. */
  note?: ReactNode;
  media?: ReactNode;
  danger?: boolean;
  /** 0 to 1. Sets how thick the curve is. */
  weight: number;
}
export interface CandidateFanProps
  extends BoxProps, StylesApiProps<CandidateFanFactory>, ElementProps<'div', 'onChange'> {
  items: readonly FanItem[];
  /** Id of the chosen item. */
  value: string | null;
  onChange: (id: string) => void;
}
export type CandidateFanFactory = Factory<{
  props: CandidateFanProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'curves' | 'curve' | 'items' | 'item' | 'media' | 'label' | 'note';
  vars: { items: '--fan-count' };
}>;

const WIDTH = 448;
const HEIGHT = 64;
/** Under the line of DecisionTimeline on a phone, where the drawing is narrower than WIDTH. */
const START = 40;
const MIN_STROKE = 1.5;
const MAX_STROKE = 6;

const varsResolver = createVarsResolver<CandidateFanFactory>((_, { items }) => ({
  items: { '--fan-count': String(items.length) },
}));

/** Curves from the end of a timeline to several results, of which one is chosen. */
export const CandidateFan = factory<CandidateFanFactory>((_props) => {
  const props = useProps('CandidateFan', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, items, value, onChange, ...others } = props;
  const getStyles = useStyles<CandidateFanFactory>({
    name: 'CandidateFan',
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
    <Box role="group" {...getStyles('root')} {...others}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" {...getStyles('curves')}>
        {items.map((item, index) => {
          const end = (WIDTH * (index + 0.5)) / items.length;
          return (
            <path
              key={item.id}
              data-danger={item.danger || undefined}
              strokeWidth={Math.max(MIN_STROKE, item.weight * MAX_STROKE)}
              d={`M${START} 0C${START} 40 ${end} 20 ${end} ${HEIGHT}`}
              {...getStyles('curve')}
            />
          );
        })}
      </svg>
      <div {...getStyles('items')}>
        {items.map((item) => (
          <UnstyledButton
            key={item.id}
            aria-pressed={item.id === value}
            data-danger={item.danger || undefined}
            onClick={() => {
              onChange(item.id);
            }}
            {...getStyles('item')}
          >
            <span {...getStyles('media')}>{item.media}</span>
            <span {...getStyles('label')}>{item.label}</span>
            {item.note && <span {...getStyles('note')}>{item.note}</span>}
          </UnstyledButton>
        ))}
      </div>
    </Box>
  );
});
CandidateFan.displayName = 'CandidateFan';
CandidateFan.classes = classes;
CandidateFan.varsResolver = varsResolver;
