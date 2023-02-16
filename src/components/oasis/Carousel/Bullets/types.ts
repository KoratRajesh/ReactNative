import type { SharedValue } from 'react-native-reanimated';

export interface BulletProps {
  activeIndex: SharedValue<number>;
  index: number;
  size: 'sm' | 'lg';
}

export interface Props {
  activeIndex: SharedValue<number>;
  count: number;
  size?: 'sm' | 'lg';
}
