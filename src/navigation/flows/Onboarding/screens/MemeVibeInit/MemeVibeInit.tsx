import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedStyledText, BaseButton, ScreenFrame, Show } from '@components';

import { useAppAssets, useMemeSeedsQuery } from '@hooks';

import styles from './styles';
import { borderRadii } from '@foundation';

import type { Props } from './types';

const MemeVibeInit = ({ navigation }: Props) => {
  const initialRenderTimeRef = useRef(Date.now());
  const [hasLoadedAfter5Seconds, setHasLoadedAfter5Seconds] = useState(false);
  const { data: memeVibeGif } = useAppAssets({
    select: (data) => data.gifs['meme-vibe-min'],
  });
  const { isLoading } = useMemeSeedsQuery({
    notifyOnChangeProps: ['isLoading'],
    onSuccess: () => {
      if ((Date.now() - initialRenderTimeRef.current) / 1000 < 3000) {
        setTimeout(() => {
          setHasLoadedAfter5Seconds(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }, 2000);
      } else {
        setHasLoadedAfter5Seconds(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    },
  });

  const hasDataLoaded = !isLoading && hasLoadedAfter5Seconds;

  const videoWrapperStyle = useAnimatedStyle(() => {
    const borderRadius = hasDataLoaded
      ? borderRadii['full']
      : borderRadii['2xl'];

    return {
      borderRadius: withSpring(borderRadius, {
        damping: 60,
        mass: 20,
        stiffness: 42,
        overshootClamping: false,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 2,
      }),
    };
  });
  const navigateToMemeVibe = useCallback(() => {
    navigation.navigate('MemeVibe');
  }, [navigation]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <Show
            when={!hasDataLoaded}
            fallback={
              <AnimatedStyledText
                key="ending-text"
                entering={FadeInDown}
                style={{ lineHeight: 30 }}
                variant="h1"
              >
                So we can suggest potential matches to you
              </AnimatedStyledText>
            }
          >
            <AnimatedStyledText
              key="starting-text"
              exiting={FadeOutUp}
              variant="h1"
            >
              Let’s pick your meme vibe
            </AnimatedStyledText>
          </Show>
          <Animated.View style={[styles.videoWrapper, videoWrapperStyle]}>
            <FastImage
              resizeMode="cover"
              source={{ uri: memeVibeGif }}
              style={styles.gif}
            />
          </Animated.View>
        </View>

        <View style={styles.buttonWrapper}>
          <Show when={hasDataLoaded}>
            <Animated.View entering={FadeIn}>
              <BaseButton label="Continue" onPress={navigateToMemeVibe} />
            </Animated.View>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MemeVibeInit;
