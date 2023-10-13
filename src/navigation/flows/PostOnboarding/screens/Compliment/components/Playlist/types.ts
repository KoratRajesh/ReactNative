import { Compliment, RegisteredArtist } from '@types';

export type Props = {
  playlist: RegisteredArtist[];
  reactToMatch: (compliment: Compliment) => void;
  index: number;
};
