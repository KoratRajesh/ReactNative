import { Pressable, ColorValue } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { StyledText } from '@components';
import { colors } from '@foundation';

import { styles } from './styles';

import type { Props } from './types';

const SpecificVibeCard = ({
  isSelected,
  vibe,
  onChange,
  imageSource,
}: Props) => {
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors.white;
    let borderColor: ColorValue = colors.transparent;

    if (isSelected) {
      backgroundColor = colors.tidalGreen;
      borderColor = colors.fernGreen;
    }
    return {
      backgroundColor,
      borderColor,
    };
  });
  return (
    <Pressable onPress={pressHandler}>
      <Animated.View style={[styles.cardWrapper, contentWrapperStyles]}>
        <Image source={imageSource} style={styles.gif} />
        <StyledText>{vibe}</StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default SpecificVibeCard;
