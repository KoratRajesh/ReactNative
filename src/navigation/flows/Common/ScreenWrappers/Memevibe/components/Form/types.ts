import { SeedData } from '@api/v3/tags/types';
export interface Props {
  onSubmit?: () => void;
  flow: 'underage' | 'onboarding';
  hideLoading?: boolean;
}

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
