import type { JSX, ReactNode } from 'react';

import { Compliment } from '@types';
import { InviteYourCrushDetails } from '@api/v3/matches/types';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  children?: ReactNode;
  mediaDetails: {
    url: string;
    blurHash: string;
    photoId?: number;
    caption?: string;
  };
  openUgcSheet?: () => void;
  scrollPercent?: SharedValue<number>;
  showUGCBadge: boolean;
  compliment: Compliment | null;
  onPressMatchRec?: () => void;
  isSuperLiked: boolean;
  name: string;
  viewProfile?: boolean;
  variant: 'blue' | 'green';
  matchType?: 'pending' | 'schmooze';
  onPressPhoto?: () => void;
  crushFlow?: boolean;
  crushDetails?: InviteYourCrushDetails | null;
  activityStatus?: string | null;
  likeSectionButton?: JSX.Element;
  isPokeProfile?: boolean;
  pokeNote?: string | null;
  isPopularProfile: boolean;
  onPressPopularTag?: () => void;
  showReplyButton?: boolean;
  isOracleMatch?: boolean;
  onPressMatchMakerInfo?: (
    type: 'about_me' | 'ideal_match' | 'profile'
  ) => void;
}

export interface MatchRecToolTipProps {
  isSuperLiked: boolean;
  text: string;
}
