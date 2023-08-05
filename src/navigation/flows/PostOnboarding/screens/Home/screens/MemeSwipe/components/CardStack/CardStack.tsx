import { Dimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import MemeCard from '../MemeCard';
import PromoCard from '../PromoCard';
import Swipeable from '../Swipeable';

import styles from './styles';

import type { Props } from './types';
import type { MemeSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

const X_CUTOFF = SCREEN_WIDTH / 5;
const Y_CUTOFF = Math.min(SCREEN_HEIGHT / 3, 60);

const MAX_RENDERED_MEMES = 3;

const CardStack = ({
  list,
  onSwipe,
  onSharePress,
  hideButtons,
  onLongPress,
  onPress,
}: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);

  for (let index = 0; index < maxRenderedCardsCount; index++) {
    const isFirstCard = index === 0;
    const itemData = list[index];

    const sharePressHandler = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!itemData.isPromo) {
        onSharePress(itemData);
      }
    };

    const longPressHandler = () => {
      if (onLongPress && !itemData.isPromo) {
        onLongPress(itemData);
      }
    };

    const onPressHandler = () => {
      if (onPress && !itemData.isPromo) {
        onPress(itemData);
      }
    };

    const renderedCardLayer = itemData.isPromo ? (
      <PromoCard data={itemData} isFirst={isFirstCard} />
    ) : (
      <MemeCard
        data={itemData as MemeSwipeableItem}
        hideButtons={hideButtons}
        isFirst={isFirstCard}
        swipeCutoffX={X_CUTOFF}
        swipeCutoffY={Y_CUTOFF}
        onLongPress={longPressHandler}
        onPress={onPressHandler}
        onSharePress={sharePressHandler}
      />
    );

    const renderedAt = new Date();
    const swipeHandler = (action: MemeSwipeAction) => {
      onSwipe({
        action,
        data: itemData,
        shownAt: renderedAt,
      });
    };

    renderedCards.push(
      <Swipeable
        key={itemData.id}
        isRelateDisabled={hideButtons}
        position={index}
        totalCards={maxRenderedCardsCount}
        xCutoff={X_CUTOFF}
        yCutoff={Y_CUTOFF}
        onSwipe={swipeHandler}
      >
        {renderedCardLayer}
      </Swipeable>
    );
  }

  return <View style={styles.wrapper}>{renderedCards}</View>;
};

export default CardStack;
