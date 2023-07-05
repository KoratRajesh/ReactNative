import { Bookmark } from '../../types';

export interface Props {
  data: Bookmark;
  onSharePress: () => void;
  removeBookmark?: (bookmark: Bookmark) => void;
}
