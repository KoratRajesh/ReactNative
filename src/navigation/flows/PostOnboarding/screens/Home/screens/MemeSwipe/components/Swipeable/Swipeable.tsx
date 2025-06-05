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
import { forwardRef, useImperativeHandle } from 'react';

const ENABLE_SWIPE_DELAY = 3000;
const Swipeable = forwardRef(
  (
    {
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
    }: Props,
    ref
  ) => {
    const wrapperStyle = useCardStyle({ position, totalCards });
    const [isCardEnabled, setIsCardEnabled] = useState(isEnabled);
    useEffect(() => {
      if (!isFirstCard) {
        setIsCardEnabled(false);
        return;
      }
      if (enableAfterDelay) {
        const timer = setTimeout(() => {
          setIsCardEnabled(true);
        }, ENABLE_SWIPE_DELAY);
        return () => clearTimeout(timer);
      }
      setIsCardEnabled(isEnabled);
    }, [enableAfterDelay, isEnabled, isFirstCard]);
    const {
      swipeGesture,
      translationX,
      translationY,
      doubleTapGesture,
      doubleTapOffsetY,
      doubleTapOpacity,
      triggerSwipeLeft,
      triggerSwipeRight,
      triggerSwipeTop,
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
    });

    const superLikeDoubleTapStyle = useCardDoubleTapStyle({
      doubleTapOffsetY,
    });

    const gesture = Gesture.Exclusive(
      swipeGesture,
      doubleTapGesture.enabled(isCardEnabled)
    );

    useImperativeHandle(ref, () => ({
      swipeLeft: () => {
        triggerSwipeLeft();
      },
      swipeRight: () => {
        triggerSwipeRight();
      },
      doubleTap: () => {
        triggerSwipeTop();
      },
    }));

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
  }
);

export default Swipeable;
