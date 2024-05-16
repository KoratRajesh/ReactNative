import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';

import { useCardOffset } from '../../providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const ANIMATION_CUTOFF = 10;

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
  hideRelate,
}: Props) => {
  const { offsetX, offsetY } = useCardOffset();

  const bookmarkOverlayStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping upwards hence offsetY becomes negative when swiped up.
    return {
      opacity: interpolate(
        offsetY.value,
        [-swipeCutoffY, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    };
  });

  // const shareOverlayStyle = useAnimatedStyle(() => {
  //   // Share gesture is swiping downward hence offsetY increases (becomes positive).
  //   return {
  //     opacity: interpolate(
  //       offsetY.value,
  //       [ANIMATION_CUTOFF, swipeCutoffY],
  //       [0, 1]
  //     ),
  //   };
  // });

  const snoozeOverlayStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping left hence offsetX decreases (becomes negative).
    return {
      opacity: interpolate(
        offsetX.value,
        [-swipeCutoffX + 1, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    };
  });

  const schmoozeOverlayStyle = useAnimatedStyle(() => {
    // Schmooze gesture is swiping right hence offsetX increases (becomes positive).
    return {
      opacity: interpolate(
        offsetX.value,
        [ANIMATION_CUTOFF, swipeCutoffX],
        [0, 1]
      ),
    };
  });

  return (
    <View style={styles.wrapper}>
      {children}

      {/* Bookmark overlay */}
      {!hideRelate && (
        <Animated.View style={[styles.overlay, bookmarkOverlayStyle]}>
          <GradientOverlay
            colors={['#9AA2EE', colors._newColors.common.white]}
            end={1}
            start={0.0132}
          >
            <FastImage
              source={require('@assets/images/meme-swipe-screen/relate.webp')}
              style={{
                height: dimensions[24],
                width: dimensions[24],
              }}
            />
            <StyledText variant="h2">Relate</StyledText>
          </GradientOverlay>
        </Animated.View>
      )}
      {/* Share overlay */}
      {/* <Animated.View style={[styles.overlay, shareOverlayStyle]}>
        <GradientOverlay
          colors={[colors.neumLimeGreen, colors._newColors.common.white]}
          end={0.9813}
          start={0.0223}
        >
          <FastImage
            source={require('@assets/images/meme-swipe-screen/share.webp')}
          />
          <StyledText variant="h2">Share</StyledText>
        </GradientOverlay>
      </Animated.View> */}

      {/* Snooze overlay */}
      <Animated.View style={[styles.overlay, snoozeOverlayStyle]}>
        <GradientOverlay
          colors={[colors.neumRed, colors.red]}
          end={1.0449}
          start={-0.014}
        >
          <FastImage
            source={require('@assets/images/meme-swipe-screen/snooze.webp')}
            style={{
              height: dimensions[24],
              width: dimensions[24],
            }}
          />
          <StyledText variant="h2">MEH</StyledText>
        </GradientOverlay>
      </Animated.View>

      {/* Schmooze overlay */}
      <Animated.View style={[styles.overlay, schmoozeOverlayStyle]}>
        <GradientOverlay
          colors={[colors.aquamarineGreenExtraLight, colors.neumGreen]}
          end={1.0326}
          start={0.0162}
        >
          <FastImage
            source={require('@assets/images/meme-swipe-screen/schmooze.webp')}
            style={{
              height: dimensions[24],
              width: dimensions[24],
            }}
          />
          <StyledText variant="h2">LOL</StyledText>
        </GradientOverlay>
      </Animated.View>
    </View>
  );
};

export default CardContentOverlay;
