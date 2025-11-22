import { IPov } from '@api/v3/matches/types';

export type Props = {
  povDetails?: IPov[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;

  //   onClose: () => void;
  //   variant: 'blue' | 'green'; // decides whether to show blue or green variant
  //   matchName: string; // name of the match
  //   matchProfilePhoto: string; // profile photo of the match
  //   humorScore: string; // humor score of the match
  //   povDetails: IPov[]; // pov details of the match compatibility
  //   version: number; // version of the card enum is 0,2
  //   matchType?: 'pending' | 'schmooze'; // type of the match
  //   onSnapToItem?: (index: number) => void; // callback function which returns the index to which the card is snapped
  //   showComplimentSection: boolean;
  //   onTapCompliment: (index: number) => void;
  //   selectedIndex: number;
};
