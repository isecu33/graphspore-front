import {
  Button,
  factory,
  Group,
  Notification,
  Portal,
  useProps,
  type Factory,
  type NotificationProps,
} from '@mantine/core';
import { useEffect, useEffectEvent, type ReactNode } from 'react';
import classes from './Toast.module.css';

export interface ToastProps extends Omit<
  NotificationProps,
  'classNames' | 'styles' | 'closeButtonProps' | 'onClose' | 'withCloseButton'
> {
  children: ReactNode;
  actionLabel: string;
  /** Closing the toast is up to it. */
  onAction: () => void;
  closeLabel: string;
  onClose: () => void;
  /** Milliseconds until it closes by itself. What it offers must also be possible somewhere else. */
  duration: number;
}
export type ToastFactory = Factory<{ props: ToastProps; ref: HTMLDivElement }>;

/** Short message above the bottom bars, with one thing to do about it. */
export const Toast = factory<ToastFactory>((_props) => {
  const { children, actionLabel, onAction, closeLabel, onClose, duration, ...others } = useProps('Toast', null, _props);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    const timer = setTimeout(() => {
      close();
    }, duration);
    return () => {
      clearTimeout(timer);
    };
  }, [duration]);
  return (
    <Portal>
      <div className={classes.place}>
        <Notification
          role="status"
          withBorder
          {...others}
          classNames={{ root: classes.root, closeButton: classes.close, title: classes.title }}
          closeButtonProps={{ 'aria-label': closeLabel }}
          onClose={onClose}
        >
          {children}
          <Group mt="xs">
            <Button size="sm" variant="filled" onClick={onAction}>
              {actionLabel}
            </Button>
          </Group>
        </Notification>
      </div>
    </Portal>
  );
});
Toast.displayName = 'Toast';
