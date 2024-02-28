import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { BlurView } from '../../oasis';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const TRACK_HEIGHT = dimensions[16];
const THUMB_HEIGHT = dimensions[6.5];
const PADDING = dimensions[0.5];

const ScrollIndicator = ({ scrollPercentProgress, height }: Props) => {
  const scrollHeight = height ?? TRACK_HEIGHT;
  const TRACK_STYLE = { height: scrollHeight };
  const thumbStyle = useAnimatedStyle(() => {
    const completeOffset = scrollHeight - THUMB_HEIGHT - 2 * PADDING;

    return {
      transform: [
        {
          translateY: interpolate(
            scrollPercentProgress.value,
            [0, 100],
            [0, completeOffset],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  return (
    <View style={[styles.wrapper, TRACK_STYLE]}>
      <BlurView style={styles.blurView}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
      </BlurView>
    </View>
  );
};

export default ScrollIndicator;
