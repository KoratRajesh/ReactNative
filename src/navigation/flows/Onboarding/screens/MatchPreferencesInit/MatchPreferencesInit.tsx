import { useEffect, useState } from 'react';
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

import { styles } from './styles';
import { borderRadii } from '@foundation';

import type { Props } from './types';

const MatchPreferencesInit = ({ navigation }: Props) => {
  const onProceed = () => navigation.navigate('MatchPreferences');

  const [isLoading, setIsLoading] = useState(true);

  const videoWrapperStyle = useAnimatedStyle(() => {
    const borderRadius = !isLoading ? borderRadii['full'] : borderRadii['2xl'];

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
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <Show
            when={isLoading}
            fallback={
              <AnimatedStyledText
                key="ending-text"
                entering={FadeInDown}
                style={{ lineHeight: 30 }}
                variant="h1"
              >
                Everyone has a preference. What’s yours?
              </AnimatedStyledText>
            }
          >
            <AnimatedStyledText
              key="starting-text"
              exiting={FadeOutUp}
              variant="h1"
            >
              Everyone has a preference. What’s yours?
            </AnimatedStyledText>
          </Show>
          <Animated.View style={[styles.videoWrapper, videoWrapperStyle]}>
            <FastImage
              resizeMode="cover"
              style={styles.gif}
              source={{
                uri: 'https://vormir.schmooze.tech/app-assets/gifs/dating-min.gif',
              }}
            />
          </Animated.View>
        </View>

        <View style={styles.buttonWrapper}>
          <Show when={!isLoading}>
            <Animated.View entering={FadeIn}>
              <BaseButton label="Continue" onPress={onProceed} />
            </Animated.View>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesInit;

// export default MatchPreferencesInit;
