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
import { Fragment } from 'react';
import classes from './StageTrack.module.css';

export interface StageTrackStage {
  id: string;
  label: string;
}
export interface StageTrackProps extends BoxProps, StylesApiProps<StageTrackFactory>, ElementProps<'button', 'value'> {
  stages: readonly StageTrackStage[];
  /** Id of the current stage. The ones before it are done. */
  value: string | null;
  /** What pressing the track does, for screen readers. Add the current stage to it. */
  label: string;
}
export type StageTrackFactory = Factory<{
  props: StageTrackProps;
  ref: HTMLButtonElement;
  stylesNames: 'root' | 'dot' | 'line';
}>;

/** Progress over the stages, as one button. */
export const StageTrack = factory<StageTrackFactory>((_props) => {
  const props = useProps('StageTrack', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, stages, value, label, ...others } = props;
  const getStyles = useStyles<StageTrackFactory>({
    name: 'StageTrack',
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
  const current = stages.findIndex((stage) => stage.id === value);
  return (
    <UnstyledButton aria-label={label} {...getStyles('root')} {...others}>
      {stages.map((stage, index) => (
        <Fragment key={stage.id}>
          {index > 0 && <span data-done={index <= current || undefined} {...getStyles('line')} />}
          <span
            title={stage.label}
            data-done={index < current || undefined}
            data-current={index === current || undefined}
            {...getStyles('dot')}
          />
        </Fragment>
      ))}
    </UnstyledButton>
  );
});
StageTrack.displayName = 'StageTrack';
StageTrack.classes = classes;
