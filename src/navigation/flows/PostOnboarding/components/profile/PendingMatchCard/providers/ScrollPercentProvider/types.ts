import type { Dispatch, ReactNode, SetStateAction } from 'react';

export interface Props {
  children: ReactNode;
}

export type ProviderValue = number;
export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>> | null;
