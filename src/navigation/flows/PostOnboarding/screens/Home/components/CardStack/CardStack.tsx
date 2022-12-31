import { Dimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

import { SwipeableCard } from '../SwipeableCard';

import {
  useCardStyle,
  useCardSwipeGesture,
  useCardSwipeStyle,
} from '../../hooks';

import { styles } from './styles';

import { Props, AnimatedSwipeableCardProps } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

const X_CUTOFF = SCREEN_WIDTH / 3.5;
const Y_CUTOFF = Math.min(SCREEN_HEIGHT / 3, 60);

const MAX_RENDERED_MEMES = 3;

const CardStack = ({ itemsData, onSwipe }: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(itemsData.size, MAX_RENDERED_MEMES);

  let renderedCardsCount = 0;
  for (const [id, item] of itemsData) {
    if (renderedCardsCount > maxRenderedCardsCount) {
      break;
    }

    renderedCards.push(
      <AnimatedSwipeableCard
        key={id}
        position={renderedCardsCount}
        totalCards={maxRenderedCardsCount}
        onSwipe={onSwipe}
      >
        <SwipeableCard url={item.contentUrl} />
      </AnimatedSwipeableCard>
    );

    ++renderedCardsCount;
  }

  return <View style={styles.wrapper}>{renderedCards}</View>;
};

const AnimatedSwipeableCard = ({
  children,
  position,
  totalCards,
  onSwipe,
}: AnimatedSwipeableCardProps) => {
  const wrapperStyle = useCardStyle({ position, totalCards });

  const { swipeGesture, translationX, translationY } = useCardSwipeGesture({
    onSwipe,
    isEnabled: position === 0,
    xCutoff: X_CUTOFF,
    yCutoff: Y_CUTOFF,
  });

  const cardSwipeStyle = useCardSwipeStyle({
    translationX,
    translationY,
    horizontalBoundary: SCREEN_WIDTH / 2,
  });

  return (
    <GestureDetector gesture={swipeGesture}>
      <Animated.View
        style={[styles.scaledCardWrapper, cardSwipeStyle, wrapperStyle]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

export { CardStack };
