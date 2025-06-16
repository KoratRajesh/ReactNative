import { CommonSeed } from '@api/v3/ugc/types';
import { LocalCategory } from '@hooks';

export interface Props {
  data: CommonSeed[];
  onCrossPress: () => void;
  isLeftSide: boolean;
  mainTopicID: number;
  selectedCategories: Map<number, LocalCategory>;
  toggleSeed: (
    seedItem: CommonSeed,
    isSelected: boolean,
    isMainTopic: boolean,
    index?: number
  ) => void;
}
