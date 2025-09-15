import type { MatchReaction, PurchasableGroupTypes } from '@types';

import { MatchProfile } from '@api/v3/matches/types';

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists'
  | 'memes'
  | 'personalityInsight';

export type SectionType =
  | 'POV_MEMES'
  | 'PHOTO_DUMP'
  | 'PROMPTS'
  | 'WATCHLIST'
  | 'ARTISTS'
  | 'UGC_MEMES'
  | 'AI_HELP'
  | 'USER_MEME_INSIGHTS';
export interface Props {
  isOnTop?: boolean;
  profileNudgePrompted?: boolean;
  data: MatchProfile;
  switchToCustomState?: boolean;
  onAction: (type: MatchReaction) => Promise<void>;
  count?: number;
  openUgcSheet: () => void;
  variant: 'green' | 'blue';
  matchType: 'pending' | 'schmooze';
  openVerifiedSheet: () => void;
  onReportPress?: () => void;
  startTime?: number;
  backgroundTime?: number;
  onPressCompliment?: () => void;
  show2xBlocker?: boolean;
  onSupervibePress?: () => void;
  profileID?: number;
  forShortcut?: boolean;
  isPokeProfile?: boolean;
}

export type PendingMatchRef = {
  supervibeMatch: () => void;
  navigateToPricing: (groupType: PurchasableGroupTypes) => void;
  handleModalToggle: () => void;
  scrollToTop: (animated: boolean) => void;
};

export const AiComplimentMatchInfo = {
  userId: 0,
  count: 0,
  orignalAiMsg: '',
  optionIndex: 1,
  isEdited: false,
};
