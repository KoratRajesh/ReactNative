import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import React, { Suspense, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable } from 'react-native';

import styles from './styles';

import { colors, dimensions } from '@foundation';
import type { Props } from './types';

const HeaderProfileButton = ({ onPress }: Props) => {
  const anim = useRef(new Animated.Value(1));
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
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
  const isPhotoAvailable = Boolean(userMedia?.[0]?.photoUrl);
  return (
    <Pressable
      style={styles.wrapper}
      hitSlop={{
        top: dimensions[2],
        bottom: dimensions[2],
        left: dimensions[2],
        right: dimensions[2],
      }}
      onPress={onPress}
    >
      {renderedIcon}
      {percentComplete == 100 ? null : (
        <Animated.View
          style={[
            styles.percentWrapper,
            !isPhotoAvailable
              ? { backgroundColor: colors.semantics.cinnamonRed }
              : {},
          ]}
        >
          <StyledText
            variant="c1-m"
            style={
              !isPhotoAvailable ? { color: colors.typography.typoWhite } : {}
            }
          >
            {percentComplete}%
          </StyledText>
        </Animated.View>
      )}
    </Pressable>
  );
};

const Icon = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <Show when={!!userMedia}>
      <FastImage
        resizeMode="cover"
        style={styles.image}
        source={
          userMedia?.[0]?.photoUrl
            ? { uri: userMedia?.[0].photoUrl }
            : require('@images/user-profile/default-user.webp')
        }
      />
    </Show>
  );
};

export default React.memo(HeaderProfileButton);
