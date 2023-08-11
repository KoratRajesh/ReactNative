import { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, dimensions } from '@foundation';
import { CrossIcon, Show, StyledText } from '@components';

import { styles } from './styles';
import type { Props } from './types';

const icons = [
  require('@images/match-recommendation-screen/thunder.webp'),
  require('@images/match-recommendation-screen/Superlike.webp'),
];

const FAB = ({
  showRizz,
  floatingButtonOpacity,
  isModalVisible,
  onModalPress,
  navigateToRizz,
}: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const widthValue = useSharedValue(60); // Initial width set to 60
  const translationX = useSharedValue(100);
  const duration = 200;

  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);
  const AnimatedText = Reanimated.createAnimatedComponent(StyledText);

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
      width: widthValue.value,
    };
  }, []);

  const textStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translationX.value }, { scale: withTiming(1) }],
    };
  });

  const onPress = () => {
    if (showRizz) {
      navigateToRizz();
    } else {
      onModalPress();
    }
  };

  useEffect(() => {
    if (!isModalVisible) {
      widthValue.value = withTiming(showRizz ? 150 : 60, { duration });
      translationX.value = withTiming(showRizz ? 0 : 100, { duration });
    }
  }, [isModalVisible, showRizz, translationX, widthValue]);

  return (
    <AnimatedPressable
      style={[styles.floatingButton, floatingButtonStyle, { aspectRatio: 1 }]}
      onPress={onPress}
    >
      <LinearGradient
        colors={['#0D476E', '#042337']}
        style={styles.linearGradient}
      >
        <Show
          fallback={<CrossIcon color={colors.white} size={dimensions[8]} />}
          when={!isModalVisible}
        >
          <Show
            when={!showRizz}
            fallback={
              <Animated.View
                style={{
                  flexDirection: 'row',
                  gap: 6,
                  alignItems: 'center',
                }}
              >
                <Image
                  source={require('@images/match-recommendation-screen/thunder.webp')}
                  style={{ height: dimensions[8], width: dimensions[8] }}
                />
                <AnimatedText
                  variant="b1-m"
                  style={[
                    {
                      color: colors.white,
                      overflow: 'hidden',
                      justifyContent: 'flex-start',
                    },
                    textStyle,
                  ]}
                >
                  Tap to rizz
                </AnimatedText>
              </Animated.View>
            }
          >
            <Carousel
              ref={carouselRef}
              autoPlay
              loop
              vertical
              data={icons}
              height={dimensions[8]}
              scrollAnimationDuration={1000}
              renderItem={({ item }) => {
                return (
                  <Image source={item} style={styles.floatingButtonIcon} />
                );
              }}
            />
          </Show>
        </Show>
      </LinearGradient>
    </AnimatedPressable>
  );
};

export default FAB;
