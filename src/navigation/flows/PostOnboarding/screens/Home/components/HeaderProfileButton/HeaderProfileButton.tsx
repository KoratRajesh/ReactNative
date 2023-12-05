import { Suspense, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText, TopNavIconButton } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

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
    <View
      style={{
        paddingBottom: 6,
      }}
    >
      <TopNavIconButton icon={renderedIcon} size="md" onPress={onPress} />

      {percentComplete == 100 ? null : (
        <>
          <Animated.View
            style={[styles.percentWrapper, { shadowRadius: anim.current }]}
          >
            <StyledText variant="c1-m">{percentComplete}%</StyledText>
          </Animated.View>
          <Pressable
            style={{
              position: 'absolute',
              bottom: 1,
              left: 0,
            }}
            onPress={onPress}
          >
            <Animated.View
              style={[
                styles.pressablePercentWrapper,
                { shadowRadius: anim.current },
              ]}
            >
              <StyledText variant="c1-m">{percentComplete}%</StyledText>
            </Animated.View>
          </Pressable>
        </>
      )}
    </View>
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

export default HeaderProfileButton;
