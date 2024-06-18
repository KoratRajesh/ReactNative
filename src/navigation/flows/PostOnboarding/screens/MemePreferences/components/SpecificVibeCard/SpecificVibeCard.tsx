import { Pressable, ColorValue } from 'react-native';
import FastImage from 'react-native-fast-image';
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
    let backgroundColor: ColorValue = colors.common.white;
    let borderColor: ColorValue = colors.common.transparent;

    if (isSelected) {
      backgroundColor = colors.background.tidalGreen;
      borderColor = colors.greenShades.greenDull1;
    }
    return {
      backgroundColor,
      borderColor,
    };
  });
  return (
    <Pressable onPress={pressHandler}>
      <Animated.View style={[styles.cardWrapper, contentWrapperStyles]}>
        <FastImage source={{ uri: imageSource }} style={styles.gif} />
        <StyledText variant="b2-m">{vibe}</StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default SpecificVibeCard;
