import { LayoutRectangle } from 'react-native';
import { MatchProfile } from '@api/v3/matches/types';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  data: MatchProfile;
  variant: 'blue' | 'green';
  matchType: 'pending' | 'schmooze';
  schmoozeMatch: () => void;
  snoozeMatch: () => void;
  superVibeMatch: () => void;
  openUgcSheet: () => void;
  scrollPercent?: SharedValue<number>;
  openVerifiedSheet: () => void;
  profileNudgePrompted?: boolean;
  onReportPress?: () => void;
  onPressMatchRec?: () => void;
  setPovCardDimensions: React.Dispatch<React.SetStateAction<LayoutRectangle>>;
  setActionButtonY: React.Dispatch<React.SetStateAction<number>>;
  isPovCardVisible: boolean;
  startTime?: number;
  backgroundTime?: number;
  onPressCompliment?: () => void;
  show2xBlocker?: boolean;
  profileID?: number;
  forShortcut?: boolean;
  isPokeProfile?: boolean;
  onPressPopularTag?: () => void;
  onClosePress?: () => void;
  forUndo?: boolean;
  undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
  isFromAiSearch?: boolean;
  onPressMatchMakerInfo?: (
    type: 'about_me' | 'ideal_match' | 'profile'
  ) => void;
}
