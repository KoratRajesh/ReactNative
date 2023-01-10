import { Pressable, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { styles } from './styles';
import { neumorphicShadows } from '@foundation';

import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const NeumorphicColoredButton = ({ children, color, onPress }: Props) => {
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

  const buttonStyle = { backgroundColor: color };

  const pressInHandler = () => {
    pressedAnimation.value = withTiming(1);
  };

  const pressOutHandler = () => {
    pressedAnimation.value = withTiming(0);
    if (onPress) {
      onPress();
    }
  };

  return (
    <AnimatedPressable
      style={[styles.wrapper, darkShadowStyle]}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
    >
      <View style={[styles.outerShadowLight, buttonStyle]}>{children}</View>
    </AnimatedPressable>
  );
};

export { NeumorphicColoredButton };
