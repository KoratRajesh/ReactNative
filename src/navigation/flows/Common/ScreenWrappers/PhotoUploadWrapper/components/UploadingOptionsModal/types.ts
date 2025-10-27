import { Source } from '@d11/react-native-fast-image';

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
};
