import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import React, { Suspense, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable } from 'react-native';

import styles from './styles';

import { dimensions } from '@foundation';
import type { Props } from './types';

const HeaderProfileButton = ({ onPress }: Props) => {
  const anim = useRef(new Animated.Value(1));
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
        <Animated.View style={styles.percentWrapper}>
          <StyledText variant="c1-m">{percentComplete}%</StyledText>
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
        source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
        style={styles.image}
      />
    </Show>
  );
};

export default React.memo(HeaderProfileButton);
