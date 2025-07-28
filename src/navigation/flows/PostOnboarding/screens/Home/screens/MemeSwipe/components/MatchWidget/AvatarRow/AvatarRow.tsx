import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import { colors, dimensions } from '@foundation';

import styles from './styles';

import type { Props } from './types';
import Avatar from '../Avatar/Avatar';
import { useMemo } from 'react';
import { Show } from '@components';

const SHIMMER_COLORS = [
  colors.background.arcticBlue,
  colors.background.arcticBlue,
];
const SHIMMER_LOCATION = [0.4, 0.8];
const MAX_PHOTOS = 2;

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const getNthCircleStyle = (n: number, total = MAX_PHOTOS) => {
  return {
    transform: [{ translateX: dimensions[2] * (total - n) }],
    zIndex: n,
  };
};

const AvatarRow = ({
  hasPlaceholder = false,
  profilePicList,
  // showPlusSignAfterPhotos = false,
  isBlurred = false,
}: Props) => {
  const photosToRender = useMemo(() => {
    if (!profilePicList) return [];
    return profilePicList;
  }, [profilePicList]);

  const renderPhotos = photosToRender.map((url, index) => {
    return (
      <ShimmerPlaceholder
        key={url === '' ? index : url}
        isInteraction={false}
        location={SHIMMER_LOCATION}
        shimmerColors={SHIMMER_COLORS}
        style={[styles.circle, getNthCircleStyle(index + 1)]}
        visible={!hasPlaceholder}
      >
        <Show when={url.length > 0}>
          <View style={styles.innerCircle}>
            <Avatar imageUrl={url} isBlurred={isBlurred} />
          </View>
        </Show>
      </ShimmerPlaceholder>
    );
  });
  return <View style={styles.circleWrapper}>{renderPhotos}</View>;
};

export default AvatarRow;
