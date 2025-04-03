import { Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

import { CardOffsetProvider } from '../../providers';

import {
  useCardStyle,
  useCardSwipeGesture,
  useCardSwipeStyle,
  useCardDoubleTapStyle,
} from '../../hooks';

import styles from './styles';

import type { Props } from './types';
import { useEffect, useState } from 'react';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const ENABLE_SWIPE_DELAY = 3000;
const Swipeable = ({
  children,
  position,
  totalCards,
  xCutoff,
  yCutoff,
  onSwipe,
  isRelateDisabled,
  isEnabled = true,
  enableAfterDelay,
  isFirstCard,
}: Props) => {
  const wrapperStyle = useCardStyle({ position, totalCards });
  const [isCardEnabled, setIsCardEnabled] = useState(isEnabled);
  useEffect(() => {
    if (isFirstCard && !isEnabled && enableAfterDelay) {
      const timer = setTimeout(() => {
        setIsCardEnabled(true);
      }, ENABLE_SWIPE_DELAY);
      return () => clearTimeout(timer);
    } else {
      setIsCardEnabled(isEnabled);
    }
  }, [enableAfterDelay, isEnabled, isFirstCard]);
  const {
    swipeGesture,
    translationX,
    translationY,
    doubleTapGesture,
    doubleTapOffsetY,
    doubleTapOpacity,
  } = useCardSwipeGesture({
    onSwipe,
    xCutoff,
    yCutoff,
    isEnabled: isCardEnabled,
    isRelateDisabled,
  });

  const cardSwipeStyle = useCardSwipeStyle({
    translationX,
    translationY,
    horizontalBoundary: SCREEN_WIDTH / 2,
  });

  const superLikeDoubleTapStyle = useCardDoubleTapStyle({
    doubleTapOffsetY,
  });

  const gesture = Gesture.Exclusive(
    swipeGesture,
    doubleTapGesture.enabled(isCardEnabled)
  );

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.wrapper,
          superLikeDoubleTapStyle,
          cardSwipeStyle,
          wrapperStyle,
        ]}
      >
        <CardOffsetProvider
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
