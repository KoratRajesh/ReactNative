import { ColorValue, Pressable } from 'react-native';

import type { Props } from './types';
import { Image } from 'expo-image';
import { styles } from './styles';
import StyledText from '../StyledText/StyledText';
import { useState } from 'react';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { borderWidths, colors, outerShadows } from '@foundation';

const imageSources = {
  Female: require('@assets/images/common/femaleAvatar.webp'),
  Male: require('@assets/images/common/maleAvatar.webp'),
  'Non-Binary': require('@assets/images/common/non-binaryAvatar.webp'),
};
const GenderCard = ({ gender, onChange, isSelected }: Props) => {
  const imageSource = imageSources[gender];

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
      style={styles.pressable}
      onPress={pressHandler}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
    >
      <Animated.View style={[styles.container, contentWrapperStyles]}>
        <Image source={imageSource} style={styles.image} />
        <StyledText style={styles.text} variant="c1-m">
          {gender}
        </StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default GenderCard;
