import type { Dispatch, ReactNode, SetStateAction } from 'react';

export interface Props {
  children: ReactNode;
}

type VoidFn = () => void;

export type ProviderValue = {
  collapseHeader: VoidFn;
  expandHeader: VoidFn;
} | null;
export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>> | null;
