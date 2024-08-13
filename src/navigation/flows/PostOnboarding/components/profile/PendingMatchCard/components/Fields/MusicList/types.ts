import type { Artist } from '@types';

export interface Props {
  data: Artist[];
  ownerName: string;
  variant: 'blue' | 'green';
  matchType?: 'pending' | 'schmooze';
}
