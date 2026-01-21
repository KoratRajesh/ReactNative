import { MatchProfile } from '@api/v3/matches/types';

export type Props = {
  title: string;
  otherUserId: number;
  variant: 'blue' | 'green';
  flow: 'match' | 'edit-profile' | 'self-profile';
  profileNudgePrompted?: boolean; // not related to ugc
  startTime?: number;
  backgroundTime?: number;
  show2xBlocker?: boolean;
  profileID?: number;
  userProfile?: MatchProfile;
  undoProfile?: MatchProfile;
  undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
  aiSearchProfile?: MatchProfile;
};
