import {
  ActionIcon,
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
import { IconZoomIn, IconZoomOut } from '@tabler/icons-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import classes from './ZoomView.module.css';

export interface ZoomViewProps extends BoxProps, StylesApiProps<ZoomViewFactory>, ElementProps<'div'> {
  src: string;
  alt: string;
  /** Any CSS height. */
  height: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  onImageError?: () => void;
}
export type ZoomViewFactory = Factory<{
  props: ZoomViewProps;
  ref: HTMLDivElement;
  stylesNames: 'root' | 'scroller' | 'image' | 'controls';
  vars: { root: '--zoom-height' };
}>;

const LEVELS = [1, 1.75, 3, 5] as const;
const DOUBLE_TAP_LEVEL = 2;
const ICON_SIZE = 22;

const varsResolver = createVarsResolver<ZoomViewFactory>((_, { height }) => ({
  root: { '--zoom-height': height },
}));

/** A whole picture that can be made larger and moved around. Give it a key to start again with another picture. */
export const ZoomView = factory<ZoomViewFactory>((_props) => {
  const props = useProps('ZoomView', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    src,
    alt,
    height: _height,
    zoomInLabel,
    zoomOutLabel,
    onImageError,
    ...others
  } = props;
  const getStyles = useStyles<ZoomViewFactory>({
    name: 'ZoomView',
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
  const scroller = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);

  /** What is in the middle stays in the middle. */
  const zoomTo = (next: number) => {
    const box = scroller.current;
    const [from, to] = [LEVELS[level], LEVELS[next]];
    if (!box || !from || !to) return;
    const middle = { x: box.scrollLeft + box.clientWidth / 2, y: box.scrollTop + box.clientHeight / 2 };
    flushSync(() => {
      setLevel(next);
    });
    box.scrollLeft = (middle.x * to) / from - box.clientWidth / 2;
    box.scrollTop = (middle.y * to) / from - box.clientHeight / 2;
  };

  return (
    <Box {...getStyles('root', { style: { '--zoom': String(LEVELS[level]) } })} {...others}>
      <Box
        ref={scroller}
        onDoubleClick={() => {
          zoomTo(level === 0 ? DOUBLE_TAP_LEVEL : 0);
        }}
        {...getStyles('scroller')}
      >
        <img src={src} alt={alt} onError={onImageError} {...getStyles('image')} />
      </Box>
      <div {...getStyles('controls')}>
        <ActionIcon
          aria-label={zoomOutLabel}
          disabled={level === 0}
          onClick={() => {
            zoomTo(level - 1);
          }}
        >
          <IconZoomOut size={ICON_SIZE} aria-hidden />
        </ActionIcon>
        <ActionIcon
          aria-label={zoomInLabel}
          disabled={level === LEVELS.length - 1}
          onClick={() => {
            zoomTo(level + 1);
          }}
        >
          <IconZoomIn size={ICON_SIZE} aria-hidden />
        </ActionIcon>
      </div>
    </Box>
  );
});
ZoomView.displayName = 'ZoomView';
ZoomView.classes = classes;
ZoomView.varsResolver = varsResolver;
