import { ReactNode, useState } from 'react';
import { Dimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import MemeCard from '../MemeCard';
import PromoCard from '../PromoCard';
import Swipeable from '../Swipeable';

import styles from './styles';

import type { Props } from './types';
import type { MemeSwipeableItem } from '@types';
import type { MemeSwipeAction } from '../../types';
import LastMemeCard from '../LastMemeCard';
import { AnalyticsManager, EventEnum } from '@managers';
const memeExhaustBucketList = [
  'exhaustion_prompt_for_purchase',
  // 'two_x_memes_activated',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
];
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
  setComingSoonModalVisible,
}: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);
  const [globalMutestate, setGlobalMutestate] = useState(false);

  for (let index = 0; index < maxRenderedCardsCount; index++) {
    const isFirstCard = index === 0;
    const itemData = list[index];
    const isSwipeDisabled =
      memeExhaustBucketList.includes(itemData.bucket) || index != 0;
    let renderedCard: ReactNode;
    const sharePressHandler = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Share Button',
        properties: { memeId: itemData.id },
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!itemData.isPromo) {
        onSharePress({ ...itemData, screen: 'Feed Screen' });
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

    const onPressMute = (val) => {
      setGlobalMutestate(val);
    };

    switch (itemData.bucket) {
      case 'exhaustion_prompt_for_purchase':
      case 'two_x_memes_activated':
      case 'two_x_memes_exhausted':
      case 'user_per_day_exhaustion':
        renderedCard = (
          <LastMemeCard
            key={itemData.id}
            setComingSoonModalVisible={setComingSoonModalVisible}
            variant={itemData.bucket}
          />
        );
        break;
      default:
        renderedCard = (
          <MemeCard
            data={itemData as MemeSwipeableItem}
            hideButtons={hideButtons}
            isFirst={isFirstCard}
            isMutedGlobal={globalMutestate}
            swipeCutoffX={X_CUTOFF}
            swipeCutoffY={Y_CUTOFF}
            onChangeMute={onPressMute}
            onLongPress={longPressHandler}
            onPress={onPressHandler}
            onSharePress={sharePressHandler}
          />
        );
        break;
    }

    const renderedCardLayer = itemData.isPromo ? (
      <PromoCard data={itemData} isFirst={isFirstCard} />
    ) : (
      renderedCard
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
        isEnabled={!isSwipeDisabled}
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
