import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const SHIMMER_COLORS = [colors.breezeBlue3, colors.breezeBlue1];
const SHIMMER_LOCATION = [0.4, 0.8];

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const AvatarRow = ({
  hasPlaceholder = false,
  firstAvatar,
  secondAvatar,
}: Props) => {
  return (
    <View style={styles.circleWrapper}>
      <ShimmerPlaceholder
        isInteraction={false}
        location={SHIMMER_LOCATION}
        shimmerColors={SHIMMER_COLORS}
        style={[styles.circle, styles.firstCircle]}
        visible={!hasPlaceholder}
      >
        <View style={styles.innerCircle}>{firstAvatar}</View>
      </ShimmerPlaceholder>
      <ShimmerPlaceholder
        isInteraction={false}
        location={SHIMMER_LOCATION}
        shimmerColors={SHIMMER_COLORS}
        style={styles.circle}
        visible={!hasPlaceholder}
      >
        <View style={styles.innerCircle}>{secondAvatar}</View>
      </ShimmerPlaceholder>
    </View>
  );
};

export default AvatarRow;
