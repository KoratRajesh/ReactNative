import { Children, isValidElement } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useDerivedValue,
} from 'react-native-reanimated';

import { Bullets } from '../Bullets';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const DURATION_PER_FRAME = 16;

const PageCarousel = ({
  children,
  scrollOffset,
  width,
  gap = dimensions[5],
}: Props) => {
  const activeBulletIndex = useDerivedValue(() => {
    return Math.round(scrollOffset.value / width);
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
        <View
          key={index}
          style={{
            paddingHorizontal: gap / 2,
            width,
          }}
        >
          {child}
        </View>
      );
    }

    return child;
  });

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: ({ contentOffset }) => {
      scrollOffset.value = contentOffset.x;
    },
  });

  return (
    <View style={[styles.wrapper, { width }]}>
      <Animated.ScrollView
        disableIntervalMomentum
        horizontal
        pagingEnabled
        scrollEventThrottle={DURATION_PER_FRAME}
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
      >
        {renderedItems}
      </Animated.ScrollView>
      {bulletCount > 1 ? (
        <View style={styles.bulletsWrapper}>
          <Bullets activeIndex={activeBulletIndex} count={bulletCount} />
        </View>
      ) : null}
    </View>
  );
};

export { PageCarousel };
