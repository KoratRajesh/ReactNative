import { useEffect } from 'react';
import Animated, {
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, State } from 'react-native-gesture-handler';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const SWITCH_WIDTH = dimensions[14];
const THUMB_WIDTH = dimensions[5];
const TRACK_WIDTH = SWITCH_WIDTH - 2 * dimensions[1.5];
const MAX_THUMB_TRANSLATION = TRACK_WIDTH - THUMB_WIDTH;

const EXPERIMENTAL_SELECTED_COLOR = '#1576B8';

/**
 * @description
 * Meant for creating other switch components by composing this component. Not meant to
 * external usage.
 *
 * @internal
 */
const BaseSwitch = ({
  isSelected,
  thumb,
  translateX,
  onChange,
  variant = 'v1',
}: Props) => {
  const isExperimentalVariant = variant === 'experimental';
  const blueBGVariant = variant === 'experimental_blue_bg';
  useEffect(() => {
    translateX.value = withSpring(isSelected ? MAX_THUMB_TRANSLATION : 0, {
      overshootClamping: true,
    });
  }, [isSelected, translateX]);

  const wrapperStyle = useAnimatedStyle(() => {
    const unselectedColor = isExperimentalVariant
      ? colors.chillGrey3
      : blueBGVariant
      ? colors.white
      : colors.flashWhiteExtraLight;
    const selectedColor =
      isExperimentalVariant || blueBGVariant
        ? EXPERIMENTAL_SELECTED_COLOR
        : colors.aquamarineGreen;

    return {
      backgroundColor: interpolateColor(
        translateX.value,
        [0, MAX_THUMB_TRANSLATION],
        [unselectedColor, selectedColor]
      ),
    };
  });

  const thumbWrapperStyle = useAnimatedStyle(() => {
    return { transform: [{ translateX: translateX.value }] };
  });

  const initialTranslateX = useSharedValue(0);
  const panGesture = Gesture.Pan()
    .onStart(() => {
      initialTranslateX.value = translateX.value;
    })
    .onUpdate(({ translationX }) => {
      const updatedValue = initialTranslateX.value + translationX;
      translateX.value = Math.min(
        Math.max(0, updatedValue),
        MAX_THUMB_TRANSLATION
      );
    })
    .onEnd(({ velocityX }) => {
      /**
       * @source
       * {@link https://github.com/wcandillon/react-native-redash/blob/master/src/Physics.ts}
       */
      const snapPoint = (
        value: number,
        velocity: number,
        points: ReadonlyArray<number>
      ): number => {
        const point = value + 0.2 * velocity;
        const deltas = points.map((p) => Math.abs(point - p));
        const minDelta = Math.min.apply(null, deltas);
        return points.filter((p) => Math.abs(point - p) === minDelta)[0] ?? 0;
      };

      const selectedSnapPoint = snapPoint(translateX.value, velocityX, [
        0,
        MAX_THUMB_TRANSLATION,
      ]);
      translateX.value = withSpring(selectedSnapPoint, {
        overshootClamping: true,
      });

      runOnJS(onChange)(selectedSnapPoint !== 0);
    });

  const tapGesture = Gesture.Tap().onStart(({ state }) => {
    if (state === State.ACTIVE) {
      const updatedValue = isSelected ? 0 : MAX_THUMB_TRANSLATION;
      runOnJS(onChange)(!isSelected);

      translateX.value = withSpring(updatedValue, { overshootClamping: true });
    }
  });

  const gesture = Gesture.Exclusive(panGesture, tapGesture);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.wrapper,
          isExperimentalVariant ? styles.experimentalWrapper : null,
          wrapperStyle,
        ]}
      >
        <Animated.View style={[styles.thumbWrapper, thumbWrapperStyle]}>
          {thumb}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};

export default BaseSwitch;
