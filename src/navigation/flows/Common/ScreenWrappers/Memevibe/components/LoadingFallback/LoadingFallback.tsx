import { useRef, useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedStyledText, BaseButton, Show } from '@components';

import { useAppAssets, useMemeSeedsQueryV2 } from '@hooks';

import styles from './styles';
import { borderRadii } from '@foundation';

import type { Props } from './types';

const LoadingFallback = ({ onProceed }: Props) => {
  const initialRenderTimeRef = useRef(Date.now());
  const [hasLoadedAfter5Seconds, setHasLoadedAfter5Seconds] = useState(false);
  const { data: gifUri } = useAppAssets({
    select: (data) => data.gifs['meme-vibe-min'],
  });

  const { isLoading } = useMemeSeedsQueryV2({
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

  return (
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
            style={styles.gif}
            source={{
              uri: gifUri ?? '',
            }}
          />
        </Animated.View>
      </View>

      <Show when={!hasDataLoaded}>
        <View style={styles.buttonWrapper}>
          <Animated.View entering={FadeIn}>
            <BaseButton label="Continue" onPress={onProceed} />
          </Animated.View>
        </View>
      </Show>
    </View>
  );
};

export default LoadingFallback;
