import { Pressable, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import styles from './styles';
import { neumorphicShadows } from '@foundation';

import type { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const NeumorphicButton = ({ children, testID, onPress, ...props }: Props) => {
  const pressedAnimation = useSharedValue(0);
  const darkShadowStyle = useAnimatedStyle(() => {
    const offsetX = neumorphicShadows.outerDark.x;
    const offsetY = neumorphicShadows.outerDark.y;

    return {
      shadowOpacity: interpolate(
        pressedAnimation.value,
        [0, 1],
        [neumorphicShadows.outerDark.opacity, 0]
      ),
      shadowOffset: {
        height: interpolate(pressedAnimation.value, [0, 1], [offsetX, 0]),
        width: interpolate(pressedAnimation.value, [0, 1], [offsetY, 0]),
      },
    };
  });

  const innerShadowStyle = useAnimatedStyle(() => {
    return {
      left: interpolate(
        pressedAnimation.value,
        [0, 1],
        [0, 2 * neumorphicShadows.inner.x]
      ),
      top: interpolate(
        pressedAnimation.value,
        [0, 1],
        [0, 2 * neumorphicShadows.inner.y]
      ),
      shadowOpacity: interpolate(
        pressedAnimation.value,
        [0, 1],
        [0, neumorphicShadows.inner.opacity]
      ),
    };
  });

  const contentStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: interpolate(pressedAnimation.value, [0, 1], [1, 0.97]) },
      ],
    };
  });

  const pressInHandler = () => {
    pressedAnimation.value = withTiming(1);
  };

  const pressOutHandler = () => {
    pressedAnimation.value = withTiming(0);
  };

  return (
    <AnimatedPressable
      style={[styles.wrapper, darkShadowStyle]}
      testID={testID}
      onPress={onPress}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <View style={styles.outerShadowLight}>
        <View style={styles.innerContentWrapper}>
          <Animated.View
            style={[
              styles.innerShadow,
              styles.innerShadowOne,
              innerShadowStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.innerShadow,
              styles.innerShadowTwo,
              innerShadowStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.innerShadow,
              styles.innerShadowThree,
              innerShadowStyle,
            ]}
          />
          <Animated.View style={contentStyle}>{children}</Animated.View>
        </View>
      </View>
    </AnimatedPressable>
  );
};

export default NeumorphicButton;
