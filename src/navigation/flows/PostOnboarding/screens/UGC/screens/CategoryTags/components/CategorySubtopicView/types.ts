import { CommonSeed } from '@api/v3/ugc/types';

export interface Props {
  data: CommonSeed[];
  onCrossPress: () => void;
  isLeftSide: boolean;
  selectedChips: number[];
  toggleSeed: (
    seedItem: CommonSeed,
    isSelected: boolean,
    isMainTopic: boolean,
    index?: number
  ) => void;
}
