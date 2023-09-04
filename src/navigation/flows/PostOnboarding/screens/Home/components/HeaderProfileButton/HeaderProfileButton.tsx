import { Suspense, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { Show, StyledText, TopNavIconButton } from '@components';
import { useUserDetailsPercentComplete, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const COLOR = '#FFFC00';
const BORDER_COLOR = '#B8B608';

const HeaderProfileButton = ({ onPress }: Props) => {
  const anim = useRef(new Animated.Value(1));
  const { percentComplete } = useUserDetailsPercentComplete();
  useEffect(() => {
    // makes the sequence loop
    Animated.loop(
      // runs given animations in a sequence
      Animated.sequence([
        // increase size
        Animated.timing(anim.current, {
          toValue: 6,
          duration: 800,
          useNativeDriver: true,
        }),
        // decrease size
        Animated.timing(anim.current, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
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
            style={{
              height: 16,
              width: 36,
              borderRadius: 14,
              position: 'absolute',
              bottom: 2,
              left: 0,
              alignContent: 'center',
              alignItems: 'center',
              backgroundColor: COLOR,
              borderColor: BORDER_COLOR,
              borderWidth: 1.2,
              shadowRadius: anim.current,
              shadowOpacity: 1,
              shadowOffset: {
                width: 0,
                height: 0,
              },
              shadowColor: COLOR,
            }}
          >
            <StyledText variant="c1-m">{percentComplete}%</StyledText>
          </Animated.View>
          <Pressable
            style={{
              position: 'absolute',
              bottom: 2,
              left: 0,
            }}
            onPress={onPress}
          >
            <Animated.View
              style={{
                height: 16,
                width: 36,
                borderRadius: 14,

                alignContent: 'center',
                alignItems: 'center',
                backgroundColor: COLOR,
                borderColor: BORDER_COLOR,
                borderWidth: 1.2,
                shadowRadius: anim.current,
                shadowOpacity: 0.8,
                shadowOffset: {
                  width: 0,
                  height: 0,
                },
                shadowColor: COLOR,
              }}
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
      <Image
        cachePolicy="memory-disk"
        contentFit="cover"
        source={userMedia?.[0]?.photoUrl ?? ''}
        style={styles.image}
      />
    </Show>
  );
};

export const HeartbeatAnimation = (
  value: Animated.Value,
  minValue: number,
  maxValue: number
) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: maxValue,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(value, {
        toValue: minValue,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(value, {
        toValue: maxValue,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(value, {
        toValue: minValue,
        duration: 2000,
        useNativeDriver: false,
      }),
    ])
  );

export default HeaderProfileButton;
