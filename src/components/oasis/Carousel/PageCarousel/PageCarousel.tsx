import { Children, isValidElement, useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';

import Bullets from '../Bullets';
import Show from '../../Show';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const DURATION_PER_FRAME = 16;

// TODO: Add story for this component.
const PageCarousel = ({
  children,
  scrollOffset,
  testID,
  width,
  bulletColor = colors.black,
  // gap = dimensions[5],
  initialScrollIndex = 0,
  keyExtractor = (index) => index,
  onActiveBulletIndexChange,
  ...props
}: Props) => {
  /**
   * TODO: Investigate whether `scrollOffset` can be provided to parent with
   * `useImperativeHandle` hook from inside instead of creating a duplicate shared value
   * i.e. `internalScrollOffset`. Same to be done in `Carousel` component.
   *
   * TODO: Replace with `useScrollViewOffset`
   * @refer {@link https://docs.swmansion.com/react-native-reanimated/docs/next/api/hooks/useScrollViewOffset}
   */
  const internalScrollOffset = useSharedValue(0);
  const listRef = useRef<Animated.ScrollView>(null);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (listRef.current) {
        listRef.current.scrollTo({
          animated: true,
          x: initialScrollIndex * width,
        });
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [initialScrollIndex, width, listRef]);

  const activeBulletIndex = useDerivedValue(() => {
    const index = Math.round(internalScrollOffset.value / width);
    return index;
  });

  let bulletCount = 0;
  const renderedItems = Children.map(children, (child, index) => {
    ++bulletCount;
    if (isValidElement(child)) {
      /**
       * Return the carousel card with an extra layer/card layer to
       * account for the gaps between cards and forcing the width on
       * each card.
       */
      return (
        <View key={keyExtractor(index)} style={{ width }}>
          {child}
        </View>
      );
    }

    return child;
  });

  const isBulletsBarVisible = bulletCount > 1;
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: ({ contentOffset }) => {
      if (onActiveBulletIndexChange && contentOffset.x % width == 0)
        runOnJS(onActiveBulletIndexChange)(Math.floor(contentOffset.x / width));
      internalScrollOffset.value = contentOffset.x;
      if (scrollOffset) {
        scrollOffset.value = contentOffset.x;
      }
    },
  });

  return (
    <View style={[styles.wrapper, { width }]}>
      <Animated.ScrollView
        ref={listRef}
        disableIntervalMomentum
        horizontal
        pagingEnabled
        scrollEventThrottle={DURATION_PER_FRAME}
        showsHorizontalScrollIndicator={false}
        testID={testID}
        onScroll={scrollHandler}
        {...props}
      >
        {renderedItems}
      </Animated.ScrollView>
      <Show when={isBulletsBarVisible}>
        <View style={styles.bulletsWrapper}>
          <Bullets
            activeIndex={activeBulletIndex}
            color={bulletColor}
            count={bulletCount}
          />
        </View>
      </Show>
    </View>
  );
};

export default PageCarousel;
