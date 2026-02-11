import { SyMiniViewProfile } from '@api/v3/matches/types';

export type Props = {
  item: SyMiniViewProfile;
  isRecentMatch: boolean;
  flattenedIndex: number;
  rowIndex: number;
  isLocked?: boolean;
  shouldApplyMargin?: boolean;
  shouldAnimate?: boolean;
  showOtherInfoList?: boolean;
};
