import { View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { Condition } from '@components/Condition';

import { styles } from './styles';

import { Props } from './types';

// TODO: Add story for this component.
const Radio = ({ isSelected }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Condition isTrue={isSelected}>
        <Animated.View
          entering={ZoomIn.duration(150)}
          exiting={ZoomOut.duration(100)}
          style={styles.dot}
        />
      </Condition>
    </View>
  );
};

export { Radio };
