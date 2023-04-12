import type { SharedValue } from 'react-native-reanimated';

export interface BulletProps {
  activeIndex: SharedValue<number>;
  color?: string;
  index: number;
  size: 'sm' | 'lg';
}

export interface Props {
  activeIndex: SharedValue<number>;
  color?: string;
  count: number;
  size?: 'sm' | 'lg';
}
