import {
  Box,
  factory,
  Radio,
  useProps,
  useStyles,
  type Factory,
  type RadioCardProps,
  type StylesApiProps,
} from '@mantine/core';
import { useId, type ReactNode } from 'react';
import classes from './ChoiceCard.module.css';

export interface ChoiceCardProps
  extends
    Omit<RadioCardProps, 'classNames' | 'styles' | 'vars' | 'variant' | 'attributes' | 'children'>,
    StylesApiProps<ChoiceCardFactory> {
  value: string;
  label: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  /** Picture above the label. */
  media?: ReactNode;
  /** CSS background shown above the label when there is no picture. */
  swatch?: string | null;
  /** Take a whole row of the group. By default only choices without picture or swatch do. */
  fullWidth?: boolean;
  /** Small control in the corner of the card, beside the choice itself and not part of it. */
  action?: ReactNode;
  /** Shown right under the card over the whole row, such as a warning about this choice. */
  detail?: ReactNode;
}
export type ChoiceCardFactory = Factory<{
  props: ChoiceCardProps;
  ref: HTMLButtonElement;
  stylesNames: 'cell' | 'action' | 'root' | 'media' | 'swatch' | 'body' | 'label' | 'description' | 'detail';
}>;

/** One answer of a ChoiceGroup. */
export const ChoiceCard = factory<ChoiceCardFactory>((_props) => {
  const props = useProps('ChoiceCard', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    label,
    description,
    media,
    swatch,
    fullWidth = !media && !swatch,
    action,
    detail,
    mod,
    ...others
  } = props;
  const getStyles = useStyles<ChoiceCardFactory>({
    name: 'ChoiceCard',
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
  const id = useId();
  return (
    <>
      <Box mod={{ 'full-width': fullWidth, 'with-action': !!action }} {...getStyles('cell')}>
        <Radio.Card
          aria-labelledby={`${id}-label`}
          aria-describedby={description ? `${id}-description` : undefined}
          mod={[{ 'full-width': fullWidth }, mod]}
          {...getStyles('root')}
          {...others}
        >
          {media && <span {...getStyles('media')}>{media}</span>}
          {!media && swatch && <span {...getStyles('swatch', { style: { background: swatch } })} />}
          <span {...getStyles('body')}>
            <span id={`${id}-label`} {...getStyles('label')}>
              {label}
            </span>
            {description && (
              <span id={`${id}-description`} {...getStyles('description')}>
                {description}
              </span>
            )}
          </span>
        </Radio.Card>
        {action && <div {...getStyles('action')}>{action}</div>}
      </Box>
      {detail && <div {...getStyles('detail')}>{detail}</div>}
    </>
  );
});
ChoiceCard.displayName = 'ChoiceCard';
ChoiceCard.classes = classes;
