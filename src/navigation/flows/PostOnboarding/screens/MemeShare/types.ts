import { MemeSwipeableItem, RecentlySharedUser } from '@types';
import { Social } from 'react-native-share';

export interface PlatformProps {
  platform?: Social;
  url: string;
  type: 'image' | 'video';
}

export interface ShareOptionProps {
  url: string;
  type: 'image' | 'video';
}

export interface ShareSheetProps {
  meme?: MemeSwipeableItem;
}

export interface RecentSectionPropType {
  onChangeSelection: (list: RecentlySharedUser[]) => void;
}
