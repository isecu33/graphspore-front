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
import { createContext, use, type ReactNode } from 'react';
import classes from './DecisionTimeline.module.css';

type GetStyles = ReturnType<typeof useStyles<DecisionTimelineFactory>>;
const StylesContext = createContext<GetStyles | null>(null);
function useTimelineStyles(): GetStyles {
  const getStyles = use(StylesContext);
  if (!getStyles) throw new Error('Parts of DecisionTimeline must be inside <DecisionTimeline>');
  return getStyles;
}

/** `conflict` is a decision that does not fit, `unknown` one without a clear answer. */
export type DecisionNodeStatus = 'default' | 'conflict' | 'unknown';

/** Heading of a group of decisions. `pending` is for the ones that are still to come. */
export interface DecisionStageProps extends ElementProps<'li'> {
  label: ReactNode;
  pending?: boolean;
  onClick?: () => void;
}
function DecisionStage({ label, pending, onClick, ...others }: DecisionStageProps) {
  const getStyles = useTimelineStyles();
  return (
    <li data-pending={pending || undefined} {...others} {...getStyles('stage')}>
      <span {...getStyles('stageDot')} />
      {onClick ? (
        <UnstyledButton onClick={onClick} {...getStyles('stageLabel')}>
          {label}
        </UnstyledButton>
      ) : (
        <span {...getStyles('stageLabel')}>{label}</span>
      )}
    </li>
  );
}

export interface DecisionNodeProps extends ElementProps<'li', 'onClick' | 'value'> {
  /** What was decided about. */
  label: ReactNode;
  /** A word that makes this decision stand out among the others. */
  tag?: ReactNode;
  /** The decision. */
  value: ReactNode;
  /** Why the node needs attention. */
  note?: ReactNode;
  /** Round picture on the line. */
  media?: ReactNode;
  status?: DecisionNodeStatus;
  onClick?: () => void;
  /** DecisionTimeline.Branch elements and other rows below the node. */
  children?: ReactNode;
}
function DecisionNode({
  label,
  tag,
  value,
  note,
  media,
  status = 'default',
  onClick,
  children,
  ...others
}: DecisionNodeProps) {
  const getStyles = useTimelineStyles();
  return (
    <li {...others} {...getStyles('node')}>
      <UnstyledButton onClick={onClick} data-status={status} {...getStyles('nodeButton')}>
        <span {...getStyles('nodeMedia')}>{media}</span>
        <span {...getStyles('nodeBody')}>
          <span {...getStyles('nodeLabel')}>
            {label} {tag}
          </span>
          <span {...getStyles('nodeValue')}>{value}</span>
          {note && <span {...getStyles('nodeNote')}>{note}</span>}
        </span>
      </UnstyledButton>
      {children}
    </li>
  );
}

/** Where another decision would have led. */
export interface DecisionBranchProps extends ElementProps<'button', 'children'> {
  label: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  danger?: boolean;
}
function DecisionBranch({ label, description, media, danger, ...others }: DecisionBranchProps) {
  const getStyles = useTimelineStyles();
  return (
    <div data-danger={danger || undefined} {...getStyles('branch')}>
      <UnstyledButton {...others} {...getStyles('branchButton')}>
        {media && <span {...getStyles('branchMedia')}>{media}</span>}
        <span>
          {label}
          {description && <span {...getStyles('branchDescription')}>{description}</span>}
        </span>
      </UnstyledButton>
    </div>
  );
}

export interface DecisionTimelineProps extends BoxProps, StylesApiProps<DecisionTimelineFactory>, ElementProps<'ol'> {}
export type DecisionTimelineFactory = Factory<{
  props: DecisionTimelineProps;
  ref: HTMLOListElement;
  stylesNames:
    | 'root'
    | 'stage'
    | 'stageDot'
    | 'stageLabel'
    | 'node'
    | 'nodeButton'
    | 'nodeMedia'
    | 'nodeBody'
    | 'nodeLabel'
    | 'nodeValue'
    | 'nodeNote'
    | 'branch'
    | 'branchButton'
    | 'branchMedia'
    | 'branchDescription';
  staticComponents: { Stage: typeof DecisionStage; Node: typeof DecisionNode; Branch: typeof DecisionBranch };
}>;

/** The decisions taken, on one line from top to bottom, with dashed branches to the ones not taken. */
export const DecisionTimeline = factory<DecisionTimelineFactory>((_props) => {
  const props = useProps('DecisionTimeline', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, children, ...others } = props;
  const getStyles = useStyles<DecisionTimelineFactory>({
    name: 'DecisionTimeline',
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
    <StylesContext value={getStyles}>
      <Box component="ol" {...getStyles('root')} {...others}>
        {children}
      </Box>
    </StylesContext>
  );
});
DecisionTimeline.displayName = 'DecisionTimeline';
DecisionTimeline.classes = classes;
DecisionTimeline.Stage = DecisionStage;
DecisionTimeline.Node = DecisionNode;
DecisionTimeline.Branch = DecisionBranch;
