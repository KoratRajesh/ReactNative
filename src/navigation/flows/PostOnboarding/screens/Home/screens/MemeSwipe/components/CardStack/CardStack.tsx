import { ReactNode, useRef } from 'react';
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
import { CompleteProfileCard } from '../CompleteProfileCard';
import PromoteReferralCard from '../PromoteReferralCard';

const memeExhaustBucketList: string[] = [
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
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

  openReferralSheet,
}: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);
  const playbackTimeMap = useRef(new Map<number, number>());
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
        properties: { memeId: itemData.id, screen: 'Feed Screen' },
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!itemData.isPromo) {
        onSharePress({ ...itemData, screen: 'Feed Screen', flow: 'post' });
      }
    };

    const longPressHandler = () => {
      if (onLongPress && !itemData.isPromo) {
        onLongPress(itemData);
      }
    };

    const setTotalPlayBackTime = (time: number) => {
      playbackTimeMap.current[itemData.id] = time;
    };

    switch (itemData.bucket) {
      case 'user_per_day_exhaustion': // -4
      case 'exhaustion_prompt_for_purchase': // -7
      case 'two_x_memes_activated': // -8
      case 'two_x_memes_exhausted': // -9
      case 'exhaustion_with_enough_profiles': // -12
      case 'exhaustion_without_profiles': // -13
        renderedCard = (
          <LastMemeCard key={itemData.id} variant={itemData.bucket} />
        );
        break;
      case 'promote_profile_completion':
        renderedCard = <CompleteProfileCard />;
        break;
      case 'promote_referral_card':
        renderedCard = (
          <PromoteReferralCard onPressButton={openReferralSheet} />
        );
        break;
      default:
        renderedCard = (
          <MemeCard
            data={itemData as MemeSwipeableItem}
            hideButtons={hideButtons}
            isFirst={isFirstCard}
            setTotalPlayBackTime={setTotalPlayBackTime}
            swipeCutoffX={X_CUTOFF}
            swipeCutoffY={Y_CUTOFF}
            onLongPress={longPressHandler}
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
        videoPlaybackTime: playbackTimeMap.current[itemData.id],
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
