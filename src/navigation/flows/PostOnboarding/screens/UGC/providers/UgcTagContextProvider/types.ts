import { CategorySeed } from '@api/v3/ugc/types';
import { Dispatch, ReactNode, SetStateAction } from 'react';

export interface Props {
  children: ReactNode;
}

export type ProviderValue = {
  categories: Map<number, CategorySeed>;
};
export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>>;
