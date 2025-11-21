import { IPov } from '@api/v3/matches/types';
import { MatchActionType } from '@types';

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
  onOpenFullScreen: (index?: number) => void;
  usermatchType?: MatchActionType;
  showTimerInfo?: boolean;
  hoursLeft?: number;
  otherUserId?: number;
};

export type POVCardInfoProps = {
  humorScore: string; // humor score of the match
  povDetails: IPov[]; // pov details of the match compatibility
  version: number; // version of the card enum is 0,2
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
};
export type MatchInfoProps = {
  matchProfilePhoto: string; // profile photo of the match
  matchName: string; // name of the match
  usermatchType?: MatchActionType;
};

export type POVInfoProps = {
  matchProfilePhoto: string; // profile photo of the match
  humorScore: string; // humor score of the match
  version: number; // version of the card enum is 0,2
  povDetails: IPov[]; // pov details of the match compatibility
};
