import { Compliment } from '@types';

export type Photo = {
  photoUrl: string;
  userMediaId: number;
  mediaType: string;
};
export type Props = {
  photos: Photo[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
