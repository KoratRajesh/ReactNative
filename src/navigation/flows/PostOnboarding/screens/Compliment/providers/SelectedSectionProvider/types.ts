import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { SectionType } from '../../types';

export interface Props {
  children: ReactNode;
  initialValue?: ProviderValue;
}
export type ProviderData = {
  id: SectionType;
  isSelected: boolean;
  title: string;
  complimentDraft: string;
};
export type ProviderValue = Map<SectionType, ProviderData> | null;
export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>> | null;
