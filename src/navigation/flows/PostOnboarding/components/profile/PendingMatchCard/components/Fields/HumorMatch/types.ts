import { IPov } from '@api/v3/matches/types';

export type Props = {
  variant: 'blue' | 'green'; // decides whether to show blue or green variant
  humorScore: string; // humor score of the match
  matchProfilePhoto: string; // profile photo of the match
  matchName: string; // name of the match
  matchID: number; // id of the match
  povDetails: IPov[]; // pov details of the match compatibility
  openUgcSheet?: () => void; // function to open ugc sheet
  onSnapToItem?: (index: number) => void; // callback function which returns the index to which the card is snapped
  screen?: string; // screen name (can be chat, match)
  version: number; // version of the card enum is 0,2
  matchType?: 'pending' | 'schmooze'; // type of the match
  isPovCardVisible: boolean;
  likeSectionButton?: JSX.Element;
  onTapPreview?: (index: number) => void;
  isPokeProfile?: boolean;
  showReplyButton?: boolean;
};
