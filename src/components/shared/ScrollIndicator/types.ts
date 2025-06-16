import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  scrollPercentProgress: SharedValue<number>;
  height?: number;
}
