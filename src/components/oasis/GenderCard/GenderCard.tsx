import { ColorValue, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { borderWidths, colors } from '@foundation';

import { styles } from './styles';
import StyledText from '../StyledText/StyledText';

import type { Props } from './types';

const imageSources = {
  Female: require('@assets/images/common/femaleAvatar.webp'),
  Male: require('@assets/images/common/maleAvatar.webp'),
  'Non-Binary': require('@assets/images/common/non-binaryAvatar.webp'),
};
const GenderCard = ({ gender, onChange, isSelected, isOnboarding }: Props) => {
  const imageSource = imageSources[gender];

  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors.white;
    let borderColor: ColorValue = isOnboarding
      ? colors.transparent
      : colors.black;
    let borderWidth = 0;
    if (isSelected) {
      borderWidth = borderWidths.normal;
      backgroundColor = colors.tidalGreen;
      borderColor = colors.fernGreen;
    }
    const shadowStyles = {
      shadowColor: colors.black,
      shadowOffset: {
        width: 0,
        height: 0,
      },
      shadowOpacity: 0.12,
      shadowRadius: 4,
    };

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
      ...(!isOnboarding && !isSelected && shadowStyles),
    };
  });
  return (
    <Pressable style={styles.pressable} onPress={pressHandler}>
      <Animated.View style={[styles.container, contentWrapperStyles]}>
        <FastImage
          resizeMode="contain"
          source={imageSource}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          {gender}
        </StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default GenderCard;
