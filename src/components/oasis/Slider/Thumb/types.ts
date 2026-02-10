import type { SharedValue } from 'react-native-reanimated';

// TODO: Add accessibility support and testID
export interface Props {
  hasLabel?: boolean;
  labelMax: number;
  labelMin: number;
  maxTranslateX: number | SharedValue<number>;
  minTranslateX: number | SharedValue<number>;
  trackWidth: number;
  translateX: SharedValue<number>;
  translateXOffset?: number;
  onDragEnd?: (translateX: number) => void;
  onDragStart?: () => void;
  liveUpdate?: boolean;
  borderWidth?: number;
}
