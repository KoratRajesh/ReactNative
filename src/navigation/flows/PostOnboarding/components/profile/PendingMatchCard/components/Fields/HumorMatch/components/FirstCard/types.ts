import { IPovCardDetails } from '@api/v3/matches/types';

export type Props = {
  onPressPrev?: () => void;
  onPressNext?: () => void;
  cardDetails: IPovCardDetails;
  version: number;
};
