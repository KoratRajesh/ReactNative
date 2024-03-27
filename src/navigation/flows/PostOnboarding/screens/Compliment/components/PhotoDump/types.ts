import { OtherUserMedia } from '@api/v3/matches/types';
import { Compliment } from '@types';

export type Props = {
  photos: OtherUserMedia[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
