import { View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const TRACK_HEIGHT = dimensions[16];
const THUMB_HEIGHT = dimensions[6.5];
const PADDING = dimensions[0.5];

const TRACK_STYLE = { height: TRACK_HEIGHT };

const ScrollIndicator = ({ scrollPercentProgress }: Props) => {
  const thumbStyle = useAnimatedStyle(() => {
    const completeOffset = TRACK_HEIGHT - THUMB_HEIGHT - 2 * PADDING;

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
