import { MemeSwipeableItem } from '@types';

export type Props = {
  item: MemeSwipeableItem | null | undefined;
  onPressReport: () => void;
  onPresShare: () => void;
  onPressMemeReason: () => void;
  onPressCreatorInfo: () => void;
  onPreAddToMyProfile: () => void;
  onPressInfo: () => void;
  isVideo: boolean;
};

export type CreatorInfoProps = {
  profilePhoto: string;
  handleName: string;
};
