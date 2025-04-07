import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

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
import { Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';

const ENABLE_SWIPE_DELAY = 3000;
const SCREEN_WIDTH = Dimensions.get('screen').width;
const EXIT_DISTANCE_X = SCREEN_WIDTH * 1.5; // Card should go off-screen
const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.25; // 30% of width

const timingConfig = { duration: 500 };
const springConfig = {
  stiffness: 120,
  damping: 10,
  mass: 0.5,
};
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
    });

    const superLikeDoubleTapStyle = useCardDoubleTapStyle({
      doubleTapOffsetY,
    });

    const gesture = Gesture.Exclusive(
      swipeGesture,
      doubleTapGesture.enabled(isCardEnabled)
    );

    // useImperativeHandle(ref, () => ({
    //   swipeLeft: () => {
    //     console.log('=====> swipeLeft ====> ');
    //     triggerSwipe('left');
    //   },
    //   swipeRight: () => {
    //     console.log('=====> swipeRight ====> ');
    //     triggerSwipe('right');
    //   },
    // }));

    const triggerHapticFeedback = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };

    useImperativeHandle(ref, () => ({
      swipeLeft: () => {
        const animationEndCallback = (hasFinished: boolean) => {
          if (hasFinished && onSwipe) {
            runOnJS(onSwipe)('SNOOZE');
            translationX.value = withSpring(0, springConfig);
            translationY.value = withSpring(0, springConfig);
          }
        };
        translationX.value = withTiming(
          -SWIPE_THRESHOLD_X,
          { duration: 200 },
          () => {
            runOnJS(triggerHapticFeedback)();
            translationX.value = withTiming(
              -EXIT_DISTANCE_X,
              timingConfig,
              animationEndCallback
            );
          }
        );
      },

      swipeRight: () => {
        console.log('=====> swipeRight ====> ');
        translationX.value = withTiming(
          SWIPE_THRESHOLD_X,
          { duration: 250 },
          () => {
            runOnJS(triggerHapticFeedback)();
            translationX.value = withTiming(
              EXIT_DISTANCE_X,
              timingConfig,
              () => {
                runOnJS(onSwipe)?.('SCHMOOZE');
                translationX.value = withTiming(0, { duration: 0 });
              }
            );
          }
        );
      },
      doubleTap: () => {
        console.log('=====> doubleTap ====> ');
        runOnJS(triggerHapticFeedback)();
        const animationEndCallback = (hasFinished: boolean) => {
          if (hasFinished && onSwipe) {
            runOnJS(onSwipe)('RELATE');
          }
        };
        doubleTapOpacity.value = withTiming(1, { duration: 600 });
        doubleTapOffsetY.value = withDelay(
          600,
          withTiming(-1000, { duration: 600 }, animationEndCallback)
        );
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
