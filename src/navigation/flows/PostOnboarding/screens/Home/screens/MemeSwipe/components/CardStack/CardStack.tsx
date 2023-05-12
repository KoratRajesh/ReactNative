import { Dimensions, View } from 'react-native';

import MemeCard from '../MemeCard';
import PromoCard from '../PromoCard';
import Swipeable from '../Swipeable';

import styles from './styles';

import type { Props } from './types';
import type { MemeSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

const X_CUTOFF = SCREEN_WIDTH / 3.5;
const Y_CUTOFF = Math.min(SCREEN_HEIGHT / 3, 60);

const MAX_RENDERED_MEMES = 3;

const CardStack = ({ itemsData, onSwipe, onPressShare }: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(itemsData.length, MAX_RENDERED_MEMES);

  let currentIterator = itemsData.firstNode;
  for (
    let index = 0;
    index < maxRenderedCardsCount && currentIterator;
    index++
  ) {
    const isFirstCard = index === 0;
    const itemData = currentIterator.value;

    const renderedCardLayer = itemData.isPromo ? (
      <PromoCard data={itemData} isFirst={isFirstCard} />
    ) : (
      <MemeCard
        data={itemData as MemeSwipeableItem}
        isFirst={isFirstCard}
        swipeCutoffX={X_CUTOFF}
        swipeCutoffY={Y_CUTOFF}
        onPressShare={() => {
          onPressShare(itemData);
        }}
      />
    );

    const renderedAt = new Date();
    const swipeHandler = (action: MemeSwipeAction) => {
      onSwipe({
        action,
        memeId: itemData.id,
        shownAt: renderedAt,
      });
    };

    renderedCards.push(
      <Swipeable
        key={itemData.id}
        position={index}
        totalCards={maxRenderedCardsCount}
        xCutoff={X_CUTOFF}
        yCutoff={Y_CUTOFF}
        onSwipe={swipeHandler}
      >
        {renderedCardLayer}
      </Swipeable>
    );

    currentIterator = currentIterator.next;
  }

  return <View style={styles.wrapper}>{renderedCards}</View>;
};

export default CardStack;
