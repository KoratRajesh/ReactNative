import { ActivityIndicator, Animated, Pressable } from 'react-native';
import React, { Suspense, useEffect, useRef } from 'react';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const HeaderProfileButton = ({ onPress }: Props) => {
  const anim = useRef(new Animated.Value(1));
  const { data } = useUserDetailsQuery({});
  const hasPhoto =
    (data?.userMedia?.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;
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
  const profileCompletion = data?.profileCompletionPercentage ?? 0;

  return (
    <Pressable
      hitSlop={{
        top: dimensions[2],
        bottom: dimensions[2],
        left: dimensions[2],
        right: dimensions[2],
      }}
      style={[
        styles.wrapper,
        { paddingBottom: profileCompletion == 100 ? 0 : 6 },
      ]}
      onPress={onPress}
    >
      {renderedIcon}
      {profileCompletion == 100 ? null : (
        <Animated.View
          style={[
            styles.percentWrapper,
            {
              backgroundColor: hasPhoto
                ? colors.background.tidalGreen
                : colors.semantics.cinnamonRed,
            },
          ]}
        >
          <StyledText
            variant="c1-m"
            style={{
              color: hasPhoto ? colors.primary.yaleBlue : colors.common.white,
            }}
          >
            {data?.profileCompletionPercentage}%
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
        source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
        style={styles.image}
      />
    </Show>
  );
};

export default React.memo(HeaderProfileButton);
