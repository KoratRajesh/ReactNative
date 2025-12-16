import { ViewStyle } from 'react-native';

export type CustomProps = {
  videoStyles?: ViewStyle;
  loaderSize?: 'small' | 'large';
  source: { uri: string };
  muted?: boolean;
  paused?: boolean;
  repeat?: boolean;
  contentFit?: 'contain' | 'cover' | 'fill';
  onLoad?: () => void;
  onLoadStart?: () => void;
  onProgress?: (data: { currentTime: number }) => void;
};
export type RNVideoRef = {
  onMute: () => void;
  onPlay: () => void;
  onPause: () => void;
};
export type Props = CustomProps;
