import { MemeSwipeableItem } from '@types';
import { Social } from 'react-native-share';
export type PlatformData = {
  id: number;
  name: string;
  packageName: string;
  isInstalled: boolean;
  iosPackageName: string;
}[];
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
  onDismissSheet: () => void;
}
