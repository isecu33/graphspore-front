import {
  Box,
  createVarsResolver,
  factory,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './MediaFrame.module.css';

export interface MediaFrameProps extends BoxProps, StylesApiProps<MediaFrameFactory>, ElementProps<'figure'> {
  /** Any CSS height. Without height and ratio the frame fills its parent. */
  height?: string;
  /** Width divided by height, used when there is no height. */
  ratio?: number;
  caption?: ReactNode;
  /** `overlay` writes on the picture over a dark fade, `below` keeps the picture clear. */
  captionPosition?: 'overlay' | 'below';
  /** Control in the top right corner. */
  action?: ReactNode;
}
export type MediaFrameFactory = Factory<{
  props: MediaFrameProps;
  ref: HTMLElement;
  stylesNames: 'root' | 'media' | 'caption' | 'action';
  vars: { root: '--frame-height' | '--frame-ratio' };
  variant: 'surface' | 'plain';
}>;

const defaultProps = { captionPosition: 'overlay', variant: 'surface' } satisfies Partial<MediaFrameProps>;
const varsResolver = createVarsResolver<MediaFrameFactory>((_, { height, ratio }) => ({
  root: { '--frame-height': height ?? (ratio ? 'auto' : '100%'), '--frame-ratio': ratio ? String(ratio) : 'auto' },
}));

/** Frame for one picture, carousel or 3D view. The child fills it. */
export const MediaFrame = factory<MediaFrameFactory>((_props) => {
  const props = useProps('MediaFrame', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    height: _height,
    ratio: _ratio,
    caption,
    captionPosition,
    action,
    children,
    mod,
    ...others
  } = props;
  const getStyles = useStyles<MediaFrameFactory>({
    name: 'MediaFrame',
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
  // Without a caption it is only a box, and as a span it can stand inside a button.
  const Tag = caption ? 'div' : 'span';
  return (
    <Box
      component={caption ? 'figure' : 'span'}
      mod={[{ caption: caption ? captionPosition : undefined }, mod]}
      {...getStyles('root')}
      {...others}
    >
      <Tag {...getStyles('media')}>{children}</Tag>
      {caption && <figcaption {...getStyles('caption')}>{caption}</figcaption>}
      {action && <Tag {...getStyles('action')}>{action}</Tag>}
    </Box>
  );
});
MediaFrame.displayName = 'MediaFrame';
MediaFrame.classes = classes;
MediaFrame.varsResolver = varsResolver;
