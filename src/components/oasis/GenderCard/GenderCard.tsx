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
const GenderCard = ({ gender, onChange, isSelected }: Props) => {
  const imageSource = imageSources[gender];

  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors._newColors.common.white;
    let borderColor: ColorValue = colors._newColors.divider.dividerBlueDiv;
    const borderWidth = borderWidths.normal;
    if (isSelected) {
      backgroundColor = colors._newColors.background.tidalGreen;
      borderColor = colors._newColors.greenShades.greenDull1;
    }

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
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
