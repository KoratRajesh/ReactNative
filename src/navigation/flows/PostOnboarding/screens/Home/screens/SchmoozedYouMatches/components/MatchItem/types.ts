import { MatchProfile, SyMiniViewProfile } from '@api/v3/matches/types';

export type Props = {
  item: MatchProfile | SyMiniViewProfile;
  isRecentMatch: boolean;
  flattenedIndex: number;
  rowIndex: number;
  isLocked?: boolean;
  shouldApplyMargin?: boolean;
  shouldAnimate?: boolean;
  showOtherInfoList?: boolean;
  isOracleMatch?: boolean;
};
