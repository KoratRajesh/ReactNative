import { Dispatch, SetStateAction } from 'react';

import { IPov } from '@api/v3/matches/types';

export type Props = {
  variant: 'blue' | 'green';
  humorScore: string;
  matchProfilePhoto: string;
  matchName: string;
  matchID: number;
  povDetails: IPov[];
  showRive: boolean;
  setShowRive: Dispatch<SetStateAction<boolean>>;
  povAnimationComplete?: () => void;
  openUgcSheet: () => void;
  onSnapToItem: (index: number) => void;
  screen?: string;
  newFlow?: boolean;
  videoOutOfRange?: boolean;
};
