import { ReactElement } from 'react';
import { SharedValue } from 'react-native-reanimated';

export interface Props {
  isSelected: boolean;
  onChange: (isSelected) => void;
  thumb: ReactElement;
  translateX: SharedValue<number>;
}
