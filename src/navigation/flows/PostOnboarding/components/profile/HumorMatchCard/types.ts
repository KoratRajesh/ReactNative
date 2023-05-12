import type { ViewStyle } from 'react-native/types';

import type { MatchReason, MemeSeed } from '@types';

export interface Props {
  hasIceBreaker?: boolean;
  matchPicUrl: string;
  percent: number;
  matchReasons: MatchReason[];
  seedList: MemeSeed[];
  selfPicUrl: string;
  style?: ViewStyle;
  onInfoIconPress?: () => void;
}

export interface ChipProps {
  label: string;
}

export interface FitTilesListProps {
  list: MatchReason[];
  onTilePress: (index: number) => void;
}

export interface ImageTileProps {
  source: string;
  onPress: () => void;
}

export interface ImageModalProps {
  imageList: Array<Pick<MatchReason, 'contentUrl'>>;
  isVisible: boolean;
  visibleTileIndex?: number;
  onClose: () => void;
}
