import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AvatarRow from '../../AvatarRow';

import styles from './styles';
import { colors } from '@foundation';

const GRADIENT_COLORS = [colors.breezeBlue3, colors.breezeBlue1];
const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 0 };

const LoadingState = () => {
  return (
    <>
      <View style={styles.shimmerWrapper}>
        <LinearGradient
          colors={GRADIENT_COLORS}
          end={GRADIENT_END}
          start={GRADIENT_START}
          style={styles.bar}
        />
        <LinearGradient
          colors={GRADIENT_COLORS}
          end={GRADIENT_END}
          start={GRADIENT_START}
          style={[styles.bar, styles.secondBar]}
        />
      </View>
      <AvatarRow />
    </>
  );
};

export default LoadingState;
