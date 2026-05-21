import { colors } from '@foundation';
import { View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import Show from '../Show';

import styles from './styles';

import type { Props } from './types';

// TODO: Add story for this component.
const Radio = ({ isSelected = false, color: colorProp }: Props) => {
  const borderColor = isSelected
    ? { borderColor: colorProp ?? colors.primary.yaleBlue }
    : { borderColor: colors.typography.tDisabled };

  return (
    <View style={[styles.wrapper, borderColor]}>
      <Show when={isSelected}>
        <Animated.View
          entering={ZoomIn.duration(150)}
          exiting={ZoomOut.duration(100)}
          style={[styles.dot, colorProp ? { backgroundColor: colorProp } : undefined]}
        />
      </Show>
    </View>
  );
};

export default Radio;
