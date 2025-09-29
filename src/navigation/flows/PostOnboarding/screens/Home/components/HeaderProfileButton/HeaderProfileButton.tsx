import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import { Suspense, useEffect, useRef } from 'react';
import {
  useFetchAvailableItems,
  useProfileBoostQuery,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';

const HeaderProfileButton = ({ onPress }: Props) => {
  const anim = useRef(new Animated.Value(1));
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  const { data: availableItems } = useFetchAvailableItems({});

  const { data: profileBoostData } = useProfileBoostQuery({});

  useEffect(() => {
    // makes the sequence loop
    Animated.loop(
      // runs given animations in a sequence
      Animated.sequence([
        // increase size
        Animated.timing(anim.current, {
          toValue: 6,
          duration: 800,
          useNativeDriver: false,
        }),
        // decrease size
        Animated.timing(anim.current, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const renderedIcon = (
    <Suspense fallback={<ActivityIndicator />}>
      <Icon />
    </Suspense>
  );

  const timeLeft =
    profileBoostData?.profileBoostEndTs &&
    profileBoostData.profileBoostEndTs - Date.now();
  const timeLeftInMinutes = timeLeft ? Math.floor(timeLeft / 60 / 1000) : 0;

  const isProfileBoostActive =
    profileBoostData?.profileBoostEndTs &&
    profileBoostData.profileBoostEndTs > Date.now();
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      {renderedIcon}
      {percentComplete == 100 ||
      (availableItems?.itemsAvailable.boostProfile ?? 0) > 0 ? null : (
        <Animated.View style={styles.percentWrapper}>
          <StyledText variant="c1-m">{percentComplete}%</StyledText>
        </Animated.View>
      )}
      {isProfileBoostActive ? <Animated.View style={styles.timeLeftWrapper}>
          <StyledText variant="c1-m">{timeLeftInMinutes}m</StyledText>
        </Animated.View> : null}
    </Pressable>
  );
};

const Icon = () => {
  const { data: availableItems } = useFetchAvailableItems({});

  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <Show when={!!userMedia}>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <FastImage
          resizeMode="cover"
          source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
          style={styles.image}
        />
        <Show when={(availableItems?.itemsAvailable.boostProfile ?? 0) > 0}>
          <FastImage
            resizeMode="cover"
            source={require('@images/profile-boost/profile-boost-icon.webp')}
            style={[styles.image, { left: -8 }]}
          />
        </Show>
      </View>
    </Show>
  );
};

export default HeaderProfileButton;
