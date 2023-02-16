import { View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import Show from '../Show';

import styles from './styles';

import type { Props } from './types';

// TODO: Add story for this component.
const Radio = ({ isSelected = false }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Show when={isSelected}>
        <Animated.View
          entering={ZoomIn.duration(150)}
          exiting={ZoomOut.duration(100)}
          style={styles.dot}
        />
      </Show>
    </View>
  );
};

export default Radio;
