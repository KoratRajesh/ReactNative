import type { Dispatch, ReactNode, SetStateAction } from 'react';

export interface Props {
  children: ReactNode;
}

export type ProviderValue = {
  isSwiping: boolean;
} | null;
export type ScrollContextProviderSetter = Dispatch<
  SetStateAction<ProviderValue>
> | null;
