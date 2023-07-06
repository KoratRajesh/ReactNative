import { Bookmark } from '@types';

export type Props = {
  currentBookmark: Bookmark;
  isModalOpen: boolean;
  closeModal: () => void;
};
