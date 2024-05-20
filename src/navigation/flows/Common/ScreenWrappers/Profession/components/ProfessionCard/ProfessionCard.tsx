import { ColorValue, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { borderWidths, colors } from '@foundation';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
const imageSources = {
  Studying: {
    uri: 'https://vormir.schmooze.tech/app-assets/gifs/studying.gif',
  },
  Working: { uri: 'https://vormir.schmooze.tech/app-assets/gifs/working.gif' },
};
const ProfessionCard = ({ isSelected, profession, onChange }: Props) => {
  const imageSource = imageSources[profession];
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  const contentWrapperStyles = useAnimatedStyle(() => {
    let backgroundColor: ColorValue = colors._newColors.common.white;
    let borderColor: ColorValue = colors._newColors.common.transparent;
    let borderWidth = 0;
    if (isSelected) {
      borderWidth = borderWidths.normal;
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
    <Pressable onPress={pressHandler}>
      <Animated.View style={[styles.cardWrapper, contentWrapperStyles]}>
        <FastImage source={imageSource} style={styles.gif} />
        <StyledText>{profession}</StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default ProfessionCard;
