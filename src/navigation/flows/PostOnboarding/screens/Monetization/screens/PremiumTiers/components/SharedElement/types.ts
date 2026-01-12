import { FastImageProps } from '@d11/react-native-fast-image';

export type FeatureRowProps = {
  onPressInfo?: () => void;
  icon: FastImageProps['source'];
  text: string;
};

export type IncludedTitleWithSeparatorProps = {
  includedTitle: string;
};
