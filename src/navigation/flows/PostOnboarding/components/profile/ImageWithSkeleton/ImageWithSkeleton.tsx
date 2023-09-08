import { useReducer } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import { Show } from '@components';

import styles from './styles';

import type { Props } from './types';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const SHIMMER_COLORS = ['#E2F6FE', '#9EE2FE'];
const SHIMMER_LOCATION = [0.4, 0.9];

const ImageWithSkeleton = ({
  source,
  style,
  resizeMode = 'cover',
  imageStyle = {},
  ...props
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);

  return (
    <View style={[styles.wrapper, style]} {...props}>
      <FastImage
        resizeMode={resizeMode}
        source={source}
        style={[styles.image, imageStyle]}
        onLoad={markImageAsLoaded}
      />
      <Show when={!isImageLoaded}>
        <View style={styles.imageFallbackWrapper}>
          <ShimmerPlaceholder
            location={SHIMMER_LOCATION}
            shimmerColors={SHIMMER_COLORS}
            style={[styles.image, styles.imageFallback]}
          />
        </View>
      </Show>
    </View>
  );
};

export default ImageWithSkeleton;
