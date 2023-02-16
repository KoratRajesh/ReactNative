import type { ComponentType, ReactNode } from 'react';

import type { ToastProps } from '@components';

export type ToastData = ToastProps;

export interface Props {
  children: ReactNode;
  toastComponent: ComponentType<ToastProps>;
}
