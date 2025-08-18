import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import type { BulletProps, Props } from './types';
import { colors, dimensions } from '@foundation';

import type { ReactNode } from 'react';
import { View } from 'react-native';
import styles from './styles';

const whiteOpacityColor = 'rgba(255,255,255,0.32)';

const Bullets = ({
  activeIndex,
  count,
  disabledColor = whiteOpacityColor,
  color = colors.common.black,
}: Props) => {
  const renderedBullets: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    renderedBullets.push(
      <Bullet
        key={index}
        activeIndex={activeIndex}
        color={color}
        disabledColor={disabledColor}
        index={index}
      />
    );
  }

  return <View style={styles.lgWrapper}>{renderedBullets}</View>;
};

const Bullet = ({
  activeIndex,
  index,
  color = colors.common.white,
  disabledColor = whiteOpacityColor,
}: BulletProps) => {
  const style = useAnimatedStyle(() => {
    const isActive = activeIndex.value === index;
    const backgroundColor = isActive ? color : disabledColor;

    return {
      backgroundColor: withTiming(backgroundColor),
      // borderColor: color,
      height: isActive ? dimensions[1.5] : dimensions[1],
    };
  });

  return <Animated.View style={[styles.bullet, style]} />;
};

export default Bullets;
