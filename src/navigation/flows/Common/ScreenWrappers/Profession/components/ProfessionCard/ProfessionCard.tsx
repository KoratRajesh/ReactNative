import { ColorValue, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

import { borderWidths, colors } from '@foundation';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { useAppAssets } from '@hooks';

const ProfessionCard = ({ isSelected, profession, onChange }: Props) => {
  const { data: placeholderImage } = useAppAssets({
    select: (data) => ({
      Stydying: data.gifs['studying'],
      Working: data.gifs['working'],
    }),
  });

  const imageSource =
    profession === 'Studying'
      ? placeholderImage?.Stydying
      : placeholderImage?.Working;
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors.common.white;
    let borderColor: ColorValue = colors.common.transparent;
    let borderWidth = 0;
    if (isSelected) {
      borderWidth = borderWidths.normal;
      backgroundColor = colors.background.tidalGreen;
      borderColor = colors.greenShades.greenDull1;
    }

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
    };
  });
  return (
    <Pressable onPress={pressHandler}>
      <Animated.View style={[styles.cardWrapper, contentWrapperStyles]}>
        <FastImage source={{ uri: imageSource ?? '' }} style={styles.gif} />
        <StyledText>{profession}</StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default ProfessionCard;
