import { Pressable } from 'react-native';
import { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { AnimatedStyledText, Radio } from '@schmoozedating/oasis';
import { colors } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const RadioTile = ({ isSelected = false, label, onPress }: Props) => {
  const textStyle = useAnimatedStyle(() => {
    const color = isSelected ? colors.trexPurple : colors.vampireBlack;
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
