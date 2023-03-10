import type { ComponentType, ReactNode } from 'react';

import type { ToastProps } from '@components';

type UnregisteredToastData = ToastProps;
interface RegisteredToastData extends UnregisteredToastData {
  id: number;
}

interface Props {
  children: ReactNode;
  toastComponent: ComponentType<ToastProps>;
}

type ReducerPayload =
  | {
      data: UnregisteredToastData;
      type: 'ENQUE';
    }
  | {
      toastId: number;
      type: 'DEQUE';
    };

export type {
  Props,
  ReducerPayload,
  RegisteredToastData,
  UnregisteredToastData,
};
