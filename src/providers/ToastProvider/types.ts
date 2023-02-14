import type { ComponentType, ReactNode } from 'react';
import type { ToastProps } from '@schmoozedating/oasis';

export type ToastData = ToastProps;

export interface Props {
  children: ReactNode;
  toastComponent: ComponentType<ToastProps>;
}
