import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ColorValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { StyledText } from '@components';
import { borderWidths, colors, outerShadows } from '@foundation';

import { styles } from './styles';
import type { Props } from './types';

const SpecificVibeCard = ({
  isSelected,
  vibe,
  onChange,
  imageSource,
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);
  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => setIsPressed(false);
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    const { x, y } = outerShadows.sm;
    let xOffset = -x;
    let yOffset = -y;
    let backgroundColor: ColorValue = colors.white;
    let borderColor: ColorValue = colors.transparent;
    let borderWidth = 0;
    if (isPressed) {
      xOffset = 0;
      yOffset = 0;
    }

    if (isSelected) {
      xOffset = 0;
      yOffset = 0;
      borderWidth = borderWidths.thick;
      backgroundColor = colors.tidalGreen;
      borderColor = colors.fernGreen;
    }

    const isAnimationBouncy = isSelected || isPressed;
    const config = {
      mass: isAnimationBouncy ? 0.05 : 0.5,
      stiffness: isAnimationBouncy ? 200 : 150,
      damping: 5,
    };

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
      transform: [
        { translateX: withSpring(xOffset, config) },
        { translateY: withSpring(yOffset, config) },
      ],
    };
  });
  return (
    <Pressable
      onPress={pressHandler}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
    >
      <Animated.View style={[styles.cardWrapper, contentWrapperStyles]}>
        <Image source={imageSource} style={styles.gif} />
        <StyledText>{vibe}</StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default SpecificVibeCard;
