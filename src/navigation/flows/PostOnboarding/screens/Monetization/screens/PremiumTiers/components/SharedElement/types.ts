import { FastImageProps } from '@d11/react-native-fast-image';

export type FeatureRowProps = {
  onPressInfo?: () => void;
  icon: FastImageProps['source'];
  text: string;
  showGradientText?: boolean;
};

export type IncludedTitleWithSeparatorProps = {
  includedTitle: string;
};
