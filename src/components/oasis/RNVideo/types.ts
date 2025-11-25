import { ViewStyle } from 'react-native';
// import { VideoProperties } from 'react-native-video';

export type CustomProps = {
  videoStyles?: ViewStyle;
  loaderSize?: 'small' | 'large';
};
export type RNVideoRef = {
  onMute: () => void;
  onPlay: () => void;
  onPause: () => void;
};
export type Props = CustomProps & any; // Omit<VideoProperties, 'style'>;
