import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { Dimensions, View } from 'react-native';
import { ReactNode, useContext, useRef } from 'react';

import { CompleteProfileCard } from '../CompleteProfileCard';
import LastMemeCard from '../LastMemeCard';
import MemeCard from '../MemeCard';
import type { MemeSwipeAction } from '../../types';
import type { MemeSwipeableItem } from '@types';
import PromoCard from '../PromoCard';
import PromoteReferralCard from '../PromoteReferralCard';
import type { Props } from './types';
import SexualWellnessCard from '../SexualWellnessCard';
import Swipeable from '../Swipeable';
import TwoXExhaustedCard from '../TwoXExhaustedCard';
import styles from './styles';
import { SwipeHandlerProvider } from '../../providers';
import { SwipeHandlerProviderValueContext } from '../../providers/SwipeHandlerProvider/SwipeHandlerProvider';
import MemeOfficerHiringCard from '../MemeOfficerHiringCard';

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
  onTapHandleName,
  openReferralSheet,
  onPressMemeOfficerCard,
}: Props) => {
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);
  const swipeHandlerData = useContext(SwipeHandlerProviderValueContext);

  const playbackTimeMap = useRef(new Map<number, number>());
  const swipeableRef = useRef<{
    swipeLeft: () => void;
    swipeRight: () => void;
    doubleTap: () => void;
  } | null>(null);
  for (let index = 0; index < maxRenderedCardsCount; index++) {
    const isFirstCard = index === 0;
    const itemData = list[index];
    let enableAfterDelay = false;
    let isSwipeDisabled =
      memeExhaustBucketList.includes(itemData.bucket) || index != 0;
    let renderedCard: ReactNode;
    const sharePressHandler = (
      showShareTextValue: boolean,
      showBlackBgShare: boolean
    ) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Share Button',
        properties: {
          memeId: itemData.id,
          screen: 'Feed Screen',
          showBlackBgShare,
          showShareTextValue,
        },
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!itemData.isPromo) {
        onSharePress({ ...itemData, screen: 'Feed Screen', flow: 'post' });
      }
    };

    const onHandleNamePress = () => {
      if (onTapHandleName && !itemData.isPromo) {
        onTapHandleName(itemData);
      }
    };

    const onPressKnowMore = () => {
      if (onPressMemeOfficerCard && !itemData.isPromo) {
        onPressMemeOfficerCard(itemData);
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

    // Shared values for card position
    // const onLolPress = () => {
    //   console.log('====> LOL');
    //   runOnJS(onSwipe)('LOL');
    // };
    // const onMehPress = () => {
    //   console.log('====> MEH');
    // };
    // const onRelatePress = () => {
    //   console.log('====> RELATE');
    // };
    const onLolPress = () => {
      swipeableRef.current?.swipeRight();
      // translationX.value = withSequence(
      //   withTiming(EXIT_DISTANCE_X, { duration: 500 }),
      //   withDelay(500, withTiming(100, { duration: 0 }))
      // );
      // swipeHandler('SCHMOOZE');
    };
    const onMehPress = () => {
      swipeableRef.current?.swipeLeft();
      // translationX.value = withSequence(
      //   withTiming(-EXIT_DISTANCE_X, { duration: 500 }),
      //   withDelay(500, withTiming(100, { duration: 0 }))
      // );
      // swipeHandler('SNOOZE');
    };

    const onRelatePress = () => {
      swipeableRef.current?.doubleTap();
      // swipeHandler('RELATE');
    };

    switch (itemData.bucket) {
      case 'two_x_memes_exhausted':
        renderedCard = <TwoXExhaustedCard />;
        break;
      case 'exhaustion_prompt_for_purchase':
      case 'exhaustion_with_enough_profiles':
      case 'exhaustion_without_profiles':
      case 'user_per_day_exhaustion':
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
      case 'sexual_wellness_discovery_card':
        renderedCard = <SexualWellnessCard />;
        break;
      case 'meme_officer_discovery_card':
        isSwipeDisabled = true;
        enableAfterDelay = true;
        renderedCard = (
          <MemeOfficerHiringCard
            isFirstCard={isFirstCard}
            onPressKnowMore={onPressKnowMore}
          />
        );
        break;
      default:
        renderedCard = (
          <MemeCard
            data={itemData as MemeSwipeableItem}
            hideButtons={hideButtons}
            isFirst={isFirstCard}
            isSwiping={swipeHandlerData?.isSwiping ?? false}
            setTotalPlayBackTime={setTotalPlayBackTime}
            swipeCutoffX={X_CUTOFF}
            swipeCutoffY={Y_CUTOFF}
            onLolPress={onLolPress}
            onLongPress={longPressHandler}
            onMehPress={onMehPress}
            onRelatePress={onRelatePress}
            onSharePress={sharePressHandler}
            onTapHandleName={onHandleNamePress}
          />
        );
        break;
    }

    // const renderedCardLayer = itemData.isPromo ? (
    //   <PromoCard data={itemData} isFirst={isFirstCard} />
    // ) : (
    //   renderedCard
    // );
    const renderedCardLayer = (
      <View
        style={{
          paddingHorizontal: isFirstCard ? 0 : 10,
          paddingVertical: isFirstCard ? 0 : 24,
        }}
      >
        {itemData.isPromo ? (
          <PromoCard data={itemData} isFirst={isFirstCard} />
        ) : (
          renderedCard
        )}
      </View>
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
        ref={swipeableRef}
        enableAfterDelay={enableAfterDelay}
        isEnabled={!isSwipeDisabled}
        isFirstCard={isFirstCard}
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

const CardStackWithSwipeHandler = (props: Props) => {
  return (
    <SwipeHandlerProvider>
      <CardStack {...props} />
    </SwipeHandlerProvider>
  );
};

export default CardStackWithSwipeHandler;
