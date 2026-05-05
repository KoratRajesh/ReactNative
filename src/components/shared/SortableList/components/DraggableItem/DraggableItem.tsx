import { Dimensions, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useAnimatedReaction,
  scrollTo,
  withTiming,
  useSharedValue,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  HandlerStateChangeEvent,
} from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  animationConfig,
  getNewIndex,
  getPosition,
  MARGIN,
} from '../../config';
import { Props } from './types';
import { useMemo } from 'react';

/**
 * For purpose of each prop, please refer to the props definition
 */
const Item = ({
  children,
  positions,
  id,
  onDragEnd,
  scrollView,
  scrollY,
  isEditingEnabled,
  onActivated,
  cardAspectRatio = 1,
  cardInRow = 2,
  horizontalPadding = 0,
  gap = MARGIN,
  width,
}: Props) => {
  const inset = useSafeAreaInsets();
  const containerHeight =
    Dimensions.get('window').height - inset.top - inset.bottom;

  const screenWidth = width ?? Dimensions.get('window').width;
  const availableWidth =
    screenWidth - horizontalPadding * 2 - gap * (cardInRow - 1);
  const SIZE = availableWidth / cardInRow;
  const cardHeight = SIZE / cardAspectRatio;

  const contentHeight =
    (Object.keys(positions.value).length / cardInRow) * (cardHeight + gap);
  const isGestureActive = useSharedValue(false);
  const isScaleActive = useSharedValue(false);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const position = useMemo(() => {
    return getPosition(
      positions.value[id]!,
      cardAspectRatio,
      cardInRow,
      horizontalPadding,
      gap,
      width
    );
  }, [
    cardAspectRatio,
    cardInRow,
    horizontalPadding,
    gap,
    id,
    positions.value,
    width,
  ]);
  const translateX = useSharedValue(position.x);
  const translateY = useSharedValue(position.y);

  useAnimatedReaction(
    () => positions.value[id]!,
    (newIndex) => {
      const pos = getPosition(
        newIndex,
        cardAspectRatio,
        cardInRow,
        horizontalPadding,
        gap,
        width
      );
      translateX.value = withTiming(pos.x, animationConfig);
      translateY.value = withTiming(pos.y, animationConfig);
    }
  );

  const panGesture = Gesture.Pan()
    .activateAfterLongPress(300)
    .enabled(isEditingEnabled)
    .onStart(() => {
      if (isEditingEnabled && id.length > 0) {
        startX.value = translateX.value;
        startY.value = translateY.value;
        isGestureActive.value = true;
        if (onActivated) {
          runOnJS(onActivated)({} as HandlerStateChangeEvent);
        }
        isScaleActive.value = true;
      }
    })
    .onUpdate((event) => {
      const { translationX, translationY } = event;
      if (isEditingEnabled && id.length > 0) {
        translateX.value = startX.value + translationX;
        translateY.value = startY.value + translationY;
        const swappablePositions = Object.keys(positions.value).filter(
          (item) => item.length > 0
        );
        const totalPositions = swappablePositions.length;
        // 1. We calculate where the tile should be
        const newIndex = getNewIndex(
          translateX.value,
          translateY.value,
          totalPositions,
          cardInRow,
          horizontalPadding,
          gap,
          cardAspectRatio,
          width
        );

        // 2. We swap the positions
        const oldIndex = positions.value[id];

        if (newIndex !== oldIndex) {
          const idToSwap = swappablePositions.find(
            (key) => positions.value[key] === newIndex
          );
          if (idToSwap) {
            // Spread operator is not supported in worklets
            // And Object.assign doesn't seem to be working on alpha.6
            const newPositions = JSON.parse(JSON.stringify(positions.value));
            newPositions[id] = newIndex;
            newPositions[idToSwap] = oldIndex;
            positions.value = newPositions;
          }
        }

        // 3. Scroll up and down if necessary
        const lowerBound = scrollY.value;
        const upperBound = lowerBound + containerHeight - cardHeight;
        const maxScroll = contentHeight - containerHeight;
        const leftToScrollDown = maxScroll - scrollY.value;
        if (translateY.value < lowerBound) {
          const diff = Math.min(lowerBound - translateY.value, lowerBound);
          scrollY.value -= diff;
          scrollTo(scrollView, 0, scrollY.value, false);
          startY.value -= diff;
          translateY.value = startY.value + translationY;
        }
        if (translateY.value > upperBound) {
          const diff = Math.min(
            translateY.value - upperBound,
            leftToScrollDown
          );
          scrollY.value += diff;
          scrollTo(scrollView, 0, scrollY.value, false);
          startY.value += diff;
          translateY.value = startY.value + translationY;
        }
      }
    })
    .onEnd(() => {
      const newPosition = getPosition(
        positions.value[id]!,
        cardAspectRatio,
        cardInRow,
        horizontalPadding,
        gap,
        width
      );
      runOnJS(onDragEnd)(positions.value);
      isGestureActive.value = false;
      isScaleActive.value = false;
      translateX.value = withTiming(newPosition.x, animationConfig);
      translateY.value = withTiming(newPosition.y, animationConfig);
    });
  const style = useAnimatedStyle(() => {
    const yValue = Number.isFinite(translateY.value) ? translateY.value : 0;
    const xValue = Number.isFinite(translateX.value) ? translateX.value : 0;
    const zIndex = isGestureActive.value ? 100 : 0;
    const scale = withSpring(isScaleActive.value ? 1.1 : 1);
    return {
      position: 'absolute',
      top: 0,
      left: 0,
      width: SIZE,
      aspectRatio: cardAspectRatio,
      zIndex,
      transform: [{ translateX: xValue }, { translateY: yValue }, { scale }],
    };
  });
  return (
    <Animated.View style={style}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={StyleSheet.absoluteFill}>
          {children}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
};

export default Item;
