import { ReactNode } from 'react';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import Stack from '../../Stack';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { BulletProps, Props } from './types';

const Bullets = ({ activeIndex, count, size = 'lg' }: Props) => {
  const renderedBullets: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    renderedBullets.push(
      <Bullet key={index} activeIndex={activeIndex} index={index} size={size} />
    );
  }

  const gap = size === 'lg' ? dimensions[1.5] : dimensions[2];

  return (
    <Stack direction="row" gap={gap}>
      {renderedBullets}
    </Stack>
  );
};

const Bullet = ({ activeIndex, index, size }: BulletProps) => {
  const style = useAnimatedStyle(() => {
    const isActive = activeIndex.value === index;

    return {
      backgroundColor: withTiming(isActive ? colors.black : colors.transparent),
      height: size === 'lg' ? dimensions[2.5] : dimensions[2],
    };
  });

  return <Animated.View style={[styles.bullet, style]} />;
};

export default Bullets;
