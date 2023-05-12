import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import { Show } from '@components';

import styles from './styles';

import type { Props } from './types';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const SHIMMER_COLORS = ['#D4F1FC', '#9CE1FC'];
const SHIMMER_LOCATION = [0.4, 0.8];

const LoadingCardStack = ({ isPending = false }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.profilePic}>
        <ShimmerPlaceholder
          isInteraction={false}
          location={SHIMMER_LOCATION}
          shimmerColors={SHIMMER_COLORS}
          style={styles.topBadge}
        />

        <View style={styles.details}>
          <ShimmerPlaceholder
            isInteraction={false}
            location={SHIMMER_LOCATION}
            shimmerColors={SHIMMER_COLORS}
            style={styles.name}
          />
          <View style={styles.pronounsWrapper}>
            <ShimmerPlaceholder
              isInteraction={false}
              location={SHIMMER_LOCATION}
              shimmerColors={SHIMMER_COLORS}
              style={styles.pronoun}
            />
            <ShimmerPlaceholder
              isInteraction={false}
              location={SHIMMER_LOCATION}
              shimmerColors={SHIMMER_COLORS}
              style={styles.pronoun}
            />
          </View>
          <ShimmerPlaceholder
            isInteraction={false}
            location={SHIMMER_LOCATION}
            shimmerColors={SHIMMER_COLORS}
            style={styles.matchPercent}
          />
        </View>
      </View>

      <View style={styles.fieldsWrapper}>
        <ShimmerPlaceholder
          isInteraction={false}
          location={SHIMMER_LOCATION}
          shimmerColors={SHIMMER_COLORS}
          style={styles.job}
        />
        <Show when={isPending}>
          <View style={styles.fab} />
        </Show>
      </View>
    </View>
  );
};

export default LoadingCardStack;
