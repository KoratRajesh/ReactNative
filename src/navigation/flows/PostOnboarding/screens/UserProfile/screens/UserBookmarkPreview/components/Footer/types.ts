import { Bookmark } from '@types';

export type Props = {
  meme: Bookmark;
  bookmarkIds: Set<number>;
  setBookmarkIds: React.Dispatch<React.SetStateAction<Set<number>>>;
};
