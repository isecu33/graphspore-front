import {
  Anchor,
  factory,
  Text,
  useProps,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type StylesApiProps,
} from '@mantine/core';
import { Fragment, type ReactNode } from 'react';
import classes from './LinkList.module.css';

export interface LinkItem {
  title: string;
  url: string;
}
export interface LinkListProps extends BoxProps, StylesApiProps<LinkListFactory>, ElementProps<'p'> {
  /** Word before the links, such as "Sources". */
  label?: ReactNode;
  links: readonly LinkItem[];
}
export type LinkListFactory = Factory<{
  props: LinkListProps;
  ref: HTMLParagraphElement;
  stylesNames: 'root' | 'link';
}>;

/** Small line of links to other sites. They open in a new tab, so that the page and its answers stay. */
export const LinkList = factory<LinkListFactory>((_props) => {
  const props = useProps('LinkList', null, _props);
  const { classNames, className, style, styles, unstyled, vars, attributes, label, links, ...others } = props;
  const getStyles = useStyles<LinkListFactory>({
    name: 'LinkList',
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
  if (!links.length) return null;
  return (
    <Text size="sm" c="dimmed" {...getStyles('root')} {...others}>
      {label && <>{label}: </>}
      {links.map((link, index) => (
        <Fragment key={index}>
          {index > 0 && '; '}
          <Anchor href={link.url} target="_blank" rel="noreferrer" {...getStyles('link')}>
            {link.title}
          </Anchor>
        </Fragment>
      ))}
    </Text>
  );
});
LinkList.displayName = 'LinkList';
LinkList.classes = classes;
