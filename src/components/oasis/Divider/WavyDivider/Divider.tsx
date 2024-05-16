import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import styles from './styles';
import { colors } from '@foundation';

// TODO: Add story for this component.
const Divider = () => {
  return (
    <View style={styles.wrapper}>
      <Svg fill="none" height="100%" viewBox="0 0 297 14" width="100%">
        <Path
          d="M1 1c15.624 0 19.39 12 36.875 12C55.361 13 59.125 1 74.75 1c15.624 0 19.39 12 36.875 12 17.486 0 21.251-12 36.875-12 15.624 0 19.389 12 36.875 12S206.626 1 222.25 1c15.624 0 19.389 12 36.875 12S280.376 1 296 1"
          stroke={colors._newColors.typography.onyx}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeMiterlimit={1.5}
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};

export default Divider;
