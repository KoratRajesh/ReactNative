import { SeedData } from '@api/v3/tags/types';

export interface Props {
  data: SeedData[];
  onCrossPress: () => void;
  isLeftSide: boolean;
  selectedChips: number[];
  toggleSeed: (
    seedItem: SeedData,
    isSelected: boolean,
    isMainTopic: boolean,
    index?: number
  ) => void;
}
