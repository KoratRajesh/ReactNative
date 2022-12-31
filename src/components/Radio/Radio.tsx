import { View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { Show } from '@components/Show';

import { styles } from './styles';

import { Props } from './types';

// TODO: Add story for this component.
const Radio = ({ isSelected }: Props) => {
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

export { Radio };
