import { SeedData } from '@api/v3/tags/types';
import { Dispatch, SetStateAction } from 'react';

export type Props = {
  setIsPreferenceChanged: Dispatch<SetStateAction<boolean>>;
  setSwipeEnabled: Dispatch<SetStateAction<boolean>>;
  vibeSeed?: string;
};

export type TooltipProps = {
  data: SeedData[];
  onCrossPress: () => void;
  isLeftSide: boolean;
  selectedChips: number[];
  toggleSeed: (
    seedItem: SeedData,
    isSelected: boolean,
    isMainTopic: boolean
  ) => void;
};
