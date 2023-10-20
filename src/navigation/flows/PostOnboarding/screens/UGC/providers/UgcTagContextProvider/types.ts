import { CategorySeed } from '@api/v3/ugc/types';

import { Dispatch, ReactNode, SetStateAction } from 'react';
export interface Props {
  children: ReactNode;
}
export type Categories = Map<number, CategorySeed>;
export type MemeCategories = Map<string, Categories>;

export type ProviderValue = {
  categories: Categories;
};

export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>>;
