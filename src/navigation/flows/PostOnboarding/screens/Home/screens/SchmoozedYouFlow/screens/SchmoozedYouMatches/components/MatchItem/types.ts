import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  item: MatchProfile;
  isFetching: boolean;
  isRecentMatch: boolean;
};

export type MatchActionProps = {
  compliment: string;
  isSuperLiked: boolean;
  isCrushMatch: boolean;
  crushText: string;
  gradientColors: string[];
};

export type MatchDataProps = {
  name: string;
  dob: Date;
  humorMatchPercentage: number;
  isVerified: boolean;
};
