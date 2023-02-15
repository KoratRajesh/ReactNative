import { Image, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { StyledText } from '@schmoozedating/oasis';

import AnimatedCloudRings from '../AnimatedCloudRings';

import styles from './styles';

import { Props } from './types';

const CarouselPage = ({
  imageSource,
  positionIndex,
  scrollOffset,
  title,
  width,
}: Props) => {
  const imageStyle = { height: (width * 2) / 3 };

  const progress = useDerivedValue(() => {
    const activeIndex = Math.round(scrollOffset.value / width);
    const currProgressValue = activeIndex === positionIndex ? 100 : 0;
    return withSpring(currProgressValue, { damping: 20 });
  });

  const animatedTextStyle = useAnimatedStyle(() => {
    const activeIndex = Math.round(scrollOffset.value / width);
    const currScaleValue = activeIndex === positionIndex ? 1 : 0;

    return {
      transform: [
        {
          scale: withTiming(currScaleValue, {
            duration: 450,
            easing: Easing.elastic(),
          }),
        },
      ],
    };
  });

  return (
    <View style={styles.tile}>
      {/* Rings and Cloud Illustration */}
      <View style={styles.cloudRingsWrapper}>
        <AnimatedCloudRings progress={progress} />
      </View>

      <Image source={imageSource} style={[styles.image, imageStyle]} />
      <Animated.View style={animatedTextStyle}>
        <StyledText style={styles.title} variant="h3">
          {title}
        </StyledText>
      </Animated.View>
    </View>
  );
};

export default CarouselPage;
