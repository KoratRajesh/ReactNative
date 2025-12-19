import { Source } from '@d11/react-native-fast-image';
import { JSX } from 'react';

export type Props = {
  onAiPhotoPress?: () => void;
  onGalleryPress: () => void;
  onCameraPress: () => void;
  showAiPhotoOption?: boolean;
};

export type OptionsProps = {
  title: string;
  subTitle: string;
  onPress?: () => void;
  showNewTag?: boolean;
  iconSource: Source;
  variant?: 'white' | 'green';
  showTopBadge?: boolean;
  topBadgeTitle?: string;
  badgeIcon?: JSX.Element;
};
