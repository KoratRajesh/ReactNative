import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Show, StyledText, Tag } from '@components';
import ProgressRing from '../ProgressRing';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { NameAgeLabelProps, Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SMALL_AVATAR_SIZE = dimensions[8];

const Avatar = ({
  collapseProgress,
  onPress,
  avatarSize = dimensions[32],
  editIconSize = dimensions[6],
}: Props) => {
  const { data } = useUserDetailsQuery();
  const age = data ? getAge(data.dob) : 0;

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
        [avatarSize, SMALL_AVATAR_SIZE]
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
      style={[styles.imageTile, { top: 72 }]}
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
          <View style={styles.editIconWrapper}>
            <FastImage
              source={require('@images/user-profile-edit-screen/edit-fab.webp')}
              style={{
                height: editIconSize,
                aspectRatio: 1,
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
          {name}, {age ?? ''}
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
