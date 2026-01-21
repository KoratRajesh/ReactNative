import { MatchProfile, MatchUgcMemes } from '@api/v3/matches/types';
import { JSX } from 'react';

export interface Props {
  data: MatchUgcMemes[];
  ownerName: string;
  variant: 'blue' | 'green';
  flow: 'match' | 'edit-profile' | 'self-profile';
  totalCount: number;
  onSnapToIndex?: (index: number) => void;
  otherUserId: number;
  profileNudgePrompted?: boolean; // not related to ugc
  matchType?: 'pending' | 'schmooze';
  likeSectionButton?: (id: number) => JSX.Element;
  onTapPreview?: (index: number) => void;
  startTime?: number;
  backgroundTime?: number;
  show2xBlocker?: boolean;
  profileID?: number;
  userProfile?: MatchProfile;
  isPokeProfile?: boolean;
  showReplyButton?: boolean;
  undoFrom?: 'shortcut' | 'meme-swipe';
  aiSearchProfile?: MatchProfile;
}
