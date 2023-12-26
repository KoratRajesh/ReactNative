import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import { colors, dimensions } from '@foundation';
import { PlusIcon, Show } from '@components';

import styles from './styles';

import type { Props } from './types';
import Avatar from '../Avatar/Avatar';
import { useMemo } from 'react';

const SHIMMER_COLORS = [colors.breezeBlue3, colors.breezeBlue1];
const SHIMMER_LOCATION = [0.4, 0.8];
const MAX_PHOTOS = 3;

const show_plus_sign_after_photos = true;
const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const getNthCircleStyle = (n: number, total = MAX_PHOTOS) => {
  return {
    transform: [{ translateX: dimensions[2] * (total - n) }],
    zIndex: n,
  };
};

const AvatarRow = ({ hasPlaceholder = false, profilePicList }: Props) => {
  const photosToRender = useMemo(() => {
    if (!profilePicList) return [];
    return profilePicList;
  }, [profilePicList]);

  const renderPhotos = photosToRender.map((url, index) => {
    return (
      <ShimmerPlaceholder
        key={url}
        isInteraction={false}
        location={SHIMMER_LOCATION}
        shimmerColors={SHIMMER_COLORS}
        style={[styles.circle, getNthCircleStyle(index)]}
        visible={!hasPlaceholder}
      >
        <View style={styles.innerCircle}>
          <Avatar isBlurred imageUrl={url} />
        </View>
      </ShimmerPlaceholder>
    );
  });
  return (
    <View style={styles.circleWrapper}>
      {renderPhotos}
      <Show when={show_plus_sign_after_photos}>
        <ShimmerPlaceholder
          isInteraction={false}
          location={SHIMMER_LOCATION}
          shimmerColors={SHIMMER_COLORS}
          style={[styles.circle, getNthCircleStyle(2)]}
          visible={!hasPlaceholder}
        >
          <View style={[styles.innerCircle, styles.plusSignWrapper]}>
            <PlusIcon color={colors.blueTypo} size={dimensions[5]} />
          </View>
        </ShimmerPlaceholder>
      </Show>
    </View>
  );
};

export default AvatarRow;
