import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  item: MatchProfile;
};

export type MatchActionProps = {
  compliment: string;
  isSuperLiked: boolean;
  isCrushMatch: boolean;
  crushText: string;
};

export type MatchDataProps = {
  name: string;
  dob: Date;
  humorMatchPercentage: number;
  isVerified: boolean;
};
