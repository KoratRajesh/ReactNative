import { Bookmark, MemeSwipeableItem } from '@types';

export interface Props {
  data: Bookmark;
  onSharePress: (item: MemeSwipeableItem | Bookmark) => void;
  removeBookmark?: (bookmark: Bookmark) => void;
}
