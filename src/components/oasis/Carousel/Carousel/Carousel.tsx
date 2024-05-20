import { Children, isValidElement, ReactNode } from 'react';
import { Dimensions, Platform, View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';

import Bullets from '../Bullets';
import Show from '../../Show';

import styles from './styles';
import { colors, dimensions, gridSystem } from '@foundation';

import type { Props } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const DURATION_PER_FRAME = 16;

// TODO: Add story for this component.
const Carousel = ({
  children,
  scrollOffset,
  testID,
  wrapperStyle,
  alignment = 'start',
  aspectRatio = 1,
  bulletColor = colors._newColors.common.black,
  columnsPerTile = 3,
  hasBullets = false,
  isNested = false,
  totalColumns = 6,
  widthDeviation = 0,
  keyExtractor = (index) => index,
  ...props
}: Props) => {
  /**
   * TODO: Investigate whether `scrollOffset` can be provided to parent with
   * `useImperativeHandle` hook from inside instead of creating a duplicate shared value
   * i.e. `internalScrollOffset`. Same to be done in `PageCarousel` component.
   *
   * TODO: Replace with `useScrollViewOffset`
   * @refer {@link https://docs.swmansion.com/react-native-reanimated/docs/next/api/hooks/useScrollViewOffset}
   */
  const internalScrollOffset = useSharedValue(0);

  const gridLayoutWidth =
    SCREEN_WIDTH - widthDeviation - (isNested ? 2 * dimensions[5] : 0);
  const gridLayout = gridSystem.getGridLayout({
    horizontalPadding: dimensions[5],
    width: gridLayoutWidth,
    gutterGap: Platform.select({
      ios: isNested
        ? dimensions[2.5] + dimensions.px
        : dimensions[3] + dimensions.px,
      android: isNested ? dimensions[3.5] : dimensions[4],
      default: isNested ? dimensions[3.5] : dimensions[4],
    }),
    totalColumns,
  });

  const tileWidth = gridLayout.getWidthByColumns(columnsPerTile);
  const tileStyle = { aspectRatio, width: tileWidth };

  const tileGap = gridLayout.gutterGap;
  const tileGapStyle = { marginRight: tileGap };

  const tileAlignment = alignment === 'center' ? 'start' : alignment;
  const contentContainerStyle = {
    paddingHorizontal:
      alignment === 'center'
        ? (gridLayout.getWidthByColumns(6) - tileWidth) / 2
        : 0,
  };

  let tileCount = 0;
  const childCount = Children.count(children);
  const renderedChildren: ReactNode[] = [];
  Children.forEach(children, (child, index) => {
    if (child && isValidElement(child)) {
      ++tileCount;
      const isLast = index === childCount - 1;

      renderedChildren.push(
        <View
          key={keyExtractor(index)}
          style={[styles.tile, tileStyle, isLast ? null : tileGapStyle]}
        >
          {child}
        </View>
      );
    }
  });

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: ({ contentOffset }) => {
      internalScrollOffset.value = contentOffset.x;
      if (scrollOffset) {
        scrollOffset.value = contentOffset.x;
      }
    },
  });

  const isBulletsBarVisible = hasBullets && tileCount > 1;
  const activeBulletIndex = useDerivedValue(() => {
    if (hasBullets) {
      return Math.round(internalScrollOffset.value / tileWidth);
    }

    return 0;
  });

  return (
    <View>
      <Animated.ScrollView
        disableIntervalMomentum
        disableScrollViewPanResponder
        horizontal
        pagingEnabled
        contentContainerStyle={contentContainerStyle}
        decelerationRate={0}
        scrollEventThrottle={DURATION_PER_FRAME}
        showsHorizontalScrollIndicator={false}
        snapToAlignment={tileAlignment}
        snapToInterval={tileWidth + tileGap}
        style={[styles.wrapper, wrapperStyle]}
        testID={testID}
        onScroll={scrollHandler}
        {...props}
      >
        {renderedChildren}
      </Animated.ScrollView>
      <Show when={isBulletsBarVisible}>
        <View style={styles.bulletsWrapper}>
          <Bullets
            activeIndex={activeBulletIndex}
            color={bulletColor}
            count={tileCount}
            size="sm"
          />
        </View>
      </Show>
    </View>
  );
};

export default Carousel;
