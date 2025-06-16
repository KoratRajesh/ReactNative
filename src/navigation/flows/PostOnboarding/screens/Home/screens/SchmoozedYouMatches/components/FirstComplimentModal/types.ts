import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  onClose: () => void;
  complimentMatch?: MatchProfile;
  navigateToMatchScreen: () => void;
};
