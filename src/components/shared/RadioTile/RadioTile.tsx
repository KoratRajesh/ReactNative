import { Pressable } from 'react-native';
import { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { AnimatedStyledText, Radio } from '../../oasis';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const RadioTile = ({ isSelected = false, label, onPress }: Props) => {
  const textStyle = useAnimatedStyle(() => {
    const color = isSelected
      ? colors._newColors.primary.yaleBlue
      : colors._newColors.typography.vampireBlack;
    const duration = isSelected ? 150 : 100;

    return {
      color: withTiming(color, { duration }),
    };
  });

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <AnimatedStyledText style={textStyle} variant="b1-m">
        {label}
      </AnimatedStyledText>
      <Radio isSelected={isSelected} />
    </Pressable>
  );
};

export default RadioTile;
