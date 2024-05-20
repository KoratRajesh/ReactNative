import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { BulletProps, Props } from './types';

const Bullets = ({
  activeIndex,
  count,
  color = colors._newColors.common.black,
  size = 'lg',
}: Props) => {
  const renderedBullets: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    renderedBullets.push(
      <Bullet
        key={index}
        activeIndex={activeIndex}
        color={color}
        index={index}
        size={size}
      />
    );
  }

  return <View style={styles[`${size}Wrapper`]}>{renderedBullets}</View>;
};

const Bullet = ({
  activeIndex,
  index,
  size,
  color = colors._newColors.common.black,
}: BulletProps) => {
  const style = useAnimatedStyle(() => {
    const isActive = activeIndex.value === index;
    const backgroundColor = isActive
      ? color
      : colors._newColors.common.transparent;

    return {
      backgroundColor: withTiming(backgroundColor),
      borderColor: color,
      height: size === 'lg' ? dimensions[2.5] : dimensions[2],
    };
  });

  return <Animated.View style={[styles.bullet, style]} />;
};

export default Bullets;
