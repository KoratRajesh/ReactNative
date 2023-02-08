import { ComponentType, ReactNode } from 'react';

import { ToastProps } from '@components';

export type ToastData = ToastProps;

export interface Props {
  children: ReactNode;
  toastComponent: ComponentType<ToastProps>;
}
