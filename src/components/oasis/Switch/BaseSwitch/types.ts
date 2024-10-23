import type { ReactElement } from 'react';
import type { SharedValue } from 'react-native-reanimated';

// TODO: Add accessibility support and testID
export interface Props {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
  thumb: ReactElement;
  translateX: SharedValue<number>;
  variant?: 'v1' | 'experimental' | 'experimental_blue_bg';
  initialTransitionEnabled?: boolean;
}
