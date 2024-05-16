import { useRef } from 'react';
import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { colors, dimensions } from '@foundation';
import { CrossIcon, Show } from '@components';

import { styles } from './styles';
import type { Props } from './types';

const icons = [
  require('@images/common/schmooze.webp'),
  require('@images/match-recommendation-screen/Superlike.webp'),
];

const FAB = ({
  floatingButtonOpacity,
  isModalVisible,
  onModalPress,
}: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const widthValue = useSharedValue(60);
  const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
      width: widthValue.value,
    };
  }, []);

  return (
    <AnimatedPressable
      style={[styles.floatingButton, floatingButtonStyle, { aspectRatio: 1 }]}
      onPress={onModalPress}
    >
      <LinearGradient
        colors={['#0D476E', '#042337']}
        style={styles.linearGradient}
      >
        <Show
          when={!isModalVisible}
          fallback={
            <CrossIcon
              color={colors._newColors.common.white}
              size={dimensions[8]}
            />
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
            width={dimensions[15]}
            renderItem={({ item }) => {
              return (
                <FastImage source={item} style={styles.floatingButtonIcon} />
              );
            }}
          />
        </Show>
      </LinearGradient>
    </AnimatedPressable>
  );
};

export default FAB;
