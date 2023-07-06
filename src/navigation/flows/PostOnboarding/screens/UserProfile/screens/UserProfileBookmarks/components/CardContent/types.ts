import { Bookmark, MemeSwipeableItem } from '@types';

export interface Props {
  contentUrl: string;
  isMuted: boolean;
  isVideo: boolean;
  shouldPlayVideo?: boolean;
  onPressShare: (item: MemeSwipeableItem | Bookmark) => void;
}
