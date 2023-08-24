import { Dispatch, SetStateAction } from 'react';

export type Props = {
  variant: 'blue' | 'green';
  humorScore: number;
  matchProfilePhoto: string;
  matchName: string;
  matchID: number;
  povDetails: {
    postId: number;
    contentUrl: string;
    prompt: string;
  }[];
  showRive: boolean;
  setShowRive: Dispatch<SetStateAction<boolean>>;
  povAnimationComplete?: () => void;
  openUgcSheet: () => void;
  onSnapToItem: (index: number) => void;
  screen?: string;
};
