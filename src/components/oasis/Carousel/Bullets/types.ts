import { SharedValue } from 'react-native-reanimated';

export interface BulletProps {
  activeIndex: SharedValue<number>;
  index: number;
}

export interface Props {
  activeIndex: SharedValue<number>;
  count: number;
}
