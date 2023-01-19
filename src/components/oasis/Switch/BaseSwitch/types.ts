import { ReactElement } from 'react';
import { SharedValue } from 'react-native-reanimated';

// TODO: Add accessibility support and testID
export interface Props {
  isSelected: boolean;
  onChange: (isSelected) => void;
  thumb: ReactElement;
  translateX: SharedValue<number>;
}
