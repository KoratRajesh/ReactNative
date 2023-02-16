import type { SharedValue } from 'react-native-reanimated';

export interface Props {
  initialStart?: number;
  min: number;
  max: number;
  initialEnd?: number;
  onChange?: (start: number, end: number) => void;
}

// TODO: Add accessibility support and testID
export interface ThumbProps {
  labelMax: number;
  labelMin: number;
  maxTranslateX: number | SharedValue<number>;
  minTranslateX: number | SharedValue<number>;
  trackWidth: number;
  translateX: SharedValue<number>;
  translateXOffset?: number;
  onDragEnd?: (translateX: number) => void;
}
