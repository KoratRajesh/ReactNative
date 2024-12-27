import { Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

import { CardOffsetProvider } from '../../providers';

import {
  useCardStyle,
  useCardSwipeGesture,
  useCardSwipeStyle,
} from '../../hooks';

import styles from './styles';

import type { Props } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const Swipeable = ({
  children,
  position,
  totalCards,
  xCutoff,
  yCutoff,
  onSwipe,
  isRelateDisabled,
  isEnabled = true,
}: Props) => {
  const wrapperStyle = useCardStyle({ position, totalCards });
  const {
    swipeGesture,
    translationX,
    translationY,
    doubleTapGesture,
    doubleTapLottieScale,
    doubleTapOffsetY,
    doubleTapOpacity,
  } = useCardSwipeGesture({
    onSwipe,
    xCutoff,
    yCutoff,
    isEnabled,
    isRelateDisabled,
  });

  const cardSwipeStyle = useCardSwipeStyle({
    translationX,
    translationY,
    horizontalBoundary: SCREEN_WIDTH / 2,
  });

  const gesture = Gesture.Exclusive(swipeGesture, doubleTapGesture);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.wrapper, cardSwipeStyle, wrapperStyle]}>
        <CardOffsetProvider
          doubleTapLottieScale={doubleTapLottieScale}
          doubleTapOffsetY={doubleTapOffsetY}
          doubleTapOpacity={doubleTapOpacity}
          offsetX={translationX}
          offsetY={translationY}
        >
          {children}
        </CardOffsetProvider>
      </Animated.View>
    </GestureDetector>
  );
};

export default Swipeable;
