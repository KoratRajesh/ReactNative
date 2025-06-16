import type { SharedValue } from 'react-native-reanimated';

export interface BulletProps {
  activeIndex: SharedValue<number>;
  color?: string;
  index: number;
}

export interface Props {
  activeIndex: SharedValue<number>;
  color?: string;
  count: number;
}
