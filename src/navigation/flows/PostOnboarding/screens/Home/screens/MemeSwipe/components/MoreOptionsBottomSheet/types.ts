import { MemeSwipeableItem } from '@types';

export type Props = {
  item: MemeSwipeableItem | null | undefined;
  onPressReport: () => void;
  onPresShare: () => void;
  onPressMemeReason: () => void;
  onPressCreatorInfo: () => void;
  onAddBookmark: () => void;
  onDismiss: () => void;
};

export type CreatorInfoProps = {
  profilePhoto: string;
  handleName: string;
};
