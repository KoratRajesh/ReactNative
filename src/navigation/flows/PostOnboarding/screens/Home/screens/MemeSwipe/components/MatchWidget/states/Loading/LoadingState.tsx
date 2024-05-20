import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import AvatarRow from '../../AvatarRow';

import styles from './styles';
import { colors } from '@foundation';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const SHIMMER_COLORS = [
  colors._newColors.background.arcticBlue,
  colors._newColors.background.arcticBlue,
];
const SHIMMER_LOCATION = [0.4, 0.8];

const LoadingState = () => {
  return (
    <>
      <View style={styles.shimmerWrapper}>
        <ShimmerPlaceholder
          isInteraction={false}
          location={SHIMMER_LOCATION}
          shimmerColors={SHIMMER_COLORS}
          style={styles.bar}
        />
        <View style={styles.secondBarWrapper}>
          <ShimmerPlaceholder
            isInteraction={false}
            location={SHIMMER_LOCATION}
            shimmerColors={SHIMMER_COLORS}
            style={styles.bar}
          />
        </View>
      </View>
      <AvatarRow hasPlaceholder profilePicList={[]} />
    </>
  );
};

export default LoadingState;
