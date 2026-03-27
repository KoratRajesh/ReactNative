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
  isUndoProfile?: boolean;
  onClosePress?: () => void;
  onPressPopularTag?: () => void;
  undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
  screenType?:
    | 'U1_AI_SEARCH_REVEAL'
    | 'U1_AI_SEARCH_PENDING'
    | 'U1_ORACLE_CURATED_REVEAL'
    | 'U1_ORACLE_CURATED_PENDING';
  isFromAiSearch?: boolean;
  analyticsProps?: Record<string, unknown>;
  onPressMatchMakerInfo?: (
    type: 'about_me' | 'ideal_match' | 'profile'
  ) => void;
}

export type PendingMatchRef = {
  supervibeMatch: () => void;
  navigateToPricing: (groupType: PurchasableGroupTypes) => void;
  handleModalToggle: () => void;
  scrollToTop: (animated: boolean) => void;
};
