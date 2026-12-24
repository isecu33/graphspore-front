import { LinkList, type LinkListProps } from '@/ui';
import { NeedsConnection } from './NeedsConnection';

/** Links to other sites, which say so when they cannot open. */
export function ExternalLinks(props: LinkListProps) {
  if (props.links.length === 0) return null;
  return (
    <>
      <LinkList {...props} />
      <NeedsConnection />
    </>
  );
}
