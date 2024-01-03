import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

import { colors, dimensions } from '@foundation';
// import { PlusIcon, Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import Avatar from '../Avatar/Avatar';
import { useMemo } from 'react';

const SHIMMER_COLORS = [colors.breezeBlue3, colors.breezeBlue1];
const SHIMMER_LOCATION = [0.4, 0.8];
const MAX_PHOTOS = 3;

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
        key={url}
        isInteraction={false}
        location={SHIMMER_LOCATION}
        shimmerColors={SHIMMER_COLORS}
        style={[styles.circle, getNthCircleStyle(index + 1)]}
        visible={!hasPlaceholder}
      >
        <View style={styles.innerCircle}>
          <Avatar imageUrl={url} isBlurred={isBlurred} />
        </View>
      </ShimmerPlaceholder>
    );
  });
  return (
    <View style={styles.circleWrapper}>
      {renderPhotos}
      {/* <Show when={showPlusSignAfterPhotos}>
        <ShimmerPlaceholder
          isInteraction={false}
          location={SHIMMER_LOCATION}
          shimmerColors={SHIMMER_COLORS}
          style={[styles.circle, getNthCircleStyle(2)]}
          visible={!hasPlaceholder}
        >
          <View style={[styles.innerCircle, styles.plusSignWrapper]}>
            <StyledText>+{profilePicList.length}</StyledText>
          </View>
        </ShimmerPlaceholder>
      </Show> */}
    </View>
  );
};

export default AvatarRow;
