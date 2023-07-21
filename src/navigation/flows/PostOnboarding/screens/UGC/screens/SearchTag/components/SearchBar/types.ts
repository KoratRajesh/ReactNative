import { Dispatch, SetStateAction } from 'react';
import { Tag } from '../../types';

export type Props = {
  isMenuVisible: boolean;
  setLocalQuery: Dispatch<SetStateAction<string>>;
  tags: Tag[];
  onSelect: (tag: Tag) => void;
  removeTag: (tag: Tag) => void;
  selectedTags: Map<number, Tag>;
};

export type TagSearchBarRef = {
  getSelectedTags: () => Tag[];
  isSaveDisabled: boolean;
};
