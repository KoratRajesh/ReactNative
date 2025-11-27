import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  item: MatchProfile;
  isRecentMatch: boolean;
  flattenedIndex: number;
  rowIndex: number;
  isLocked?: boolean;
  shouldApplyMargin?: boolean;
};
