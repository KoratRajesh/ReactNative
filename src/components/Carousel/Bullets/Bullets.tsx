import { ReactNode } from 'react';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Stack } from '../../Stack';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { BulletProps, Props } from './types';

const Bullets = ({ activeIndex, count }: Props) => {
  const renderedBullets: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    renderedBullets.push(
      <Bullet key={index} activeIndex={activeIndex} index={index} />
    );
  }

  return (
    <Stack direction="row" gap={dimensions[1.5]}>
      {renderedBullets}
    </Stack>
  );
};

const Bullet = ({ activeIndex, index }: BulletProps) => {
  const style = useAnimatedStyle(() => {
    const isActive = activeIndex.value === index;

    return {
      backgroundColor: withTiming(isActive ? colors.black : colors.transparent),
    };
  });

  return <Animated.View style={[styles.bullet, style]} />;
};

export { Bullets };
