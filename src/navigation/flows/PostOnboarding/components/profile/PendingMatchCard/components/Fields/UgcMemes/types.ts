import type { UgcMeme } from '@types';

export interface Props {
  data: UgcMeme[];
  ownerName: string;
  variant: 'blue' | 'green';
  flow: 'match' | 'profile';
}
