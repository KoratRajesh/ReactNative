import { MemeSwipeableItem } from '@types';

export type Props = {
  item: MemeSwipeableItem | null | undefined;
  onPressReport: () => void;
  onPresShare: () => void;
  onPressMemeReason: () => void;
  onPressCreatorInfo: () => void;
  onPreAddToMyProfile: () => void;
  onPreInfo: () => void;
};

export type CreatorInfoProps = {
  profilePhoto: string;
  handleName: string;
};

export type AddToProfileProps = {
  onPreInfo: () => void;
  onPreAddToMyProfile: () => void;
  imageUrl: string;
};
