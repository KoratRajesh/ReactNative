import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Show, StyledText, Tag } from '@components';
import ProgressRing from '../ProgressRing';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';
import { dimensions, gridSystem } from '@foundation';

import type { NameAgeLabelProps, Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* Dimension calculations */
const SCREEN_WIDTH = Dimensions.get('screen').width;

const LARGE_AVATAR_SIZE = dimensions[32];
const SMALL_AVATAR_SIZE = dimensions[8];

const DEFAULT_BAR_WIDTH =
  SCREEN_WIDTH - 2 * gridSystem.screenGrid.horizontalPadding;

const LARGE_LEFT_OFFSET = (DEFAULT_BAR_WIDTH - LARGE_AVATAR_SIZE) / 2;

const Avatar = ({ collapseProgress, selfRectRef, onPress }: Props) => {
  const { data } = useUserDetailsQuery();
  const age = data ? getAge(data.dob) : 0;

  const imageTileStyle = useAnimatedStyle(() => {
    const isLayoutAvailable = !!selfRectRef.current;
    let left = LARGE_LEFT_OFFSET;
    let top: number | string = '50%';

    if (isLayoutAvailable) {
      const containerHeight = selfRectRef.current.height;

      left = interpolate(
        collapseProgress.value,
        [0, 1],
        [LARGE_LEFT_OFFSET, selfRectRef.current.x]
      );

      top = interpolate(
        collapseProgress.value,
        [0, 1],
        [containerHeight / 2, (containerHeight - SMALL_AVATAR_SIZE) / 2]
      );
    }

    return { left, top };
  });

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [LARGE_AVATAR_SIZE, SMALL_AVATAR_SIZE]
      ),
    };
  });

  const tagWrapperStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(collapseProgress.value, [0, 0.2], [1, 0]),
    };
  });

  return (
    <AnimatedPressable
      style={[styles.imageTile, imageTileStyle]}
      onPress={onPress}
    >
      <View style={styles.circleWrapper}>
        <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
          <ProfileProgressRing />
          <FastImage
            style={styles.image}
            source={{
              uri:
                (data && data.userMedia.length > 0
                  ? data.userMedia[0].photoUrl
                  : '') ?? '',
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: 6,
              top: 12,
            }}
          >
            <FastImage
              source={require('@images/user-profile-edit-screen/edit-fab.webp')}
              style={{
                height: 24,
                width: 24,
              }}
            />
          </View>
        </Animated.View>
        <Animated.View style={[styles.tagWrapper, tagWrapperStyle]}>
          <ProfilePercentCompleteTag />
        </Animated.View>
      </View>

      <NameAgeLabel
        age={age}
        isVerified={data?.isProfileVerified}
        name={data?.firstName ?? ''}
        onPress={onPress}
      />
    </AnimatedPressable>
  );
};

const NameAgeLabel = ({
  age,
  name,
  onPress,
  isVerified,
}: NameAgeLabelProps) => {
  return (
    <Animated.View>
      <Pressable
        style={{
          flexDirection: 'row',
          gap: dimensions[2],
        }}
        onPress={onPress}
      >
        <StyledText numberOfLines={1} variant="h3">
          {name}, {age}
        </StyledText>
        <Show when={isVerified ?? false}>
          <FastImage
            source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
        </Show>
      </Pressable>
    </Animated.View>
  );
};

const ProfileProgressRing = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  return (
    <ProgressRing
      completePercent={percentComplete}
      style={styles.percentRing}
    />
  );
};

const ProfilePercentCompleteTag = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const percentCompleteLabel = `${percentComplete}% completed`;

  return <Tag colorScheme="white" label={percentCompleteLabel} size="md" />;
};

export default Avatar;
export { ProfilePercentCompleteTag, ProfileProgressRing };
