import { ColorValue, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { borderWidths, colors } from '@foundation';

import { styles } from './styles';
import StyledText from '../StyledText/StyledText';

import type { Props } from './types';
import * as Haptics from 'expo-haptics';

const imageSources = {
  Female: require('@assets/images/common/female-avatar.webp'),
  Male: require('@assets/images/common/male-avatar.webp'),
  Women: require('@assets/images/common/female-avatar.webp'),
  Men: require('@assets/images/common/male-avatar.webp'),
  'Non-Binary': require('@assets/images/common/non-binary-avatar.webp'),
};
const GenderCard = ({
  gender,
  onChange,
  isSelected,
  variant = 'horizontal',
}: Props) => {
  const imageSource = imageSources[gender];

  const pressHandler = () => {
    if (onChange) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors.common.white;
    let borderColor: ColorValue =
      variant === 'horizontal'
        ? colors.common.white
        : colors.divider.dividerBlueDiv;
    const borderWidth = borderWidths.normal;
    if (isSelected) {
      backgroundColor = colors.background.tidalGreen;
      borderColor =
        variant === 'horizontal'
          ? colors.divider.dividerBlueDiv
          : colors.greenShades.greenDull1;
    }

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
    };
  });
  return (
    <Pressable
      style={variant === 'horizontal' ? null : styles.pressable}
      onPress={pressHandler}
    >
      <Animated.View
        style={[
          variant === 'horizontal' ? styles.hContainer : styles.vContainer,
          contentWrapperStyles,
        ]}
      >
        <FastImage
          source={imageSource}
          style={variant === 'horizontal' ? styles.hImage : styles.vImage}
        />
        <StyledText style={styles.text} variant="b2-m">
          {gender}
        </StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default GenderCard;
