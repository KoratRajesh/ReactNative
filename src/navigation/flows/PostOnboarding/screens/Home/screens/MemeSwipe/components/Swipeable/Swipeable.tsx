import { Dimensions } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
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
  const { swipeGesture, translationX, translationY } = useCardSwipeGesture({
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

  return (
    <GestureDetector gesture={swipeGesture}>
      <Animated.View
        style={[
          styles.wrapper,
          cardSwipeStyle,
          isEnabled ? wrapperStyle : null,
        ]}
      >
        <CardOffsetProvider offsetX={translationX} offsetY={translationY}>
          {children}
        </CardOffsetProvider>
      </Animated.View>
    </GestureDetector>
  );
};

export default Swipeable;
