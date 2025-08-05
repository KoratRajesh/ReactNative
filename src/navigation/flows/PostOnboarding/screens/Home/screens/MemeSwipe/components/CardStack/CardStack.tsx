import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { Dimensions, View, Animated } from 'react-native';
import {
  createRef,
  JSX,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { CompleteProfileCard } from '../CompleteProfileCard';
import LastMemeCard from '../LastMemeCard';
import MemeCard from '../MemeCard';
import MemeOfficerHiringCard from '../MemeOfficerHiringCard';
import type { MemeSwipeAction } from '../../types';
import type { MemeSwipeableItem } from '@types';
import PersonalityInsightsIntroCard from '../PersonalityInsightsIntroCard';
import PromoCard from '../PromoCard';
import PromoteReferralCard from '../PromoteReferralCard';
import type { Props } from './types';
import SexualWellnessCard from '../SexualWellnessCard';
import { SwipeHandlerProvider } from '../../providers';
import { SwipeHandlerProviderValueContext } from '../../providers/SwipeHandlerProvider/SwipeHandlerProvider';
import Swipeable from '../Swipeable';
import TwoXExhaustedCard from '../TwoXExhaustedCard';
import styles from './styles';
import FreeComplimentsCard from '../FreeComplimentsCard';
import { ProfileRatingIntroCard } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components';
import TwoXProfilesCard from '../TwoXProfilesCard';
import { ShortcutIntroCard } from '../../../Shortcut/components';

const memeExhaustBucketList: string[] = [
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
];
const SCREEN_WIDTH = Dimensions.get('screen').width;
const X_CUTOFF = SCREEN_WIDTH * 0.2;
const Y_CUTOFF = 60;

const MAX_RENDERED_MEMES = 3;
export interface SwipeableHandle {
  swipeLeft: () => void;
  swipeRight: () => void;
  doubleTap: () => void;
}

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
  const [isInitialRenderDone, setIsInitialRenderDone] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsInitialRenderDone(true);
    }, 0);
    return () => clearTimeout(timeout);
  }, []);
  const renderedCards: JSX.Element[] = [];
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);
  const swipeHandlerData = useContext(SwipeHandlerProviderValueContext);
  const playbackTimeMap = useRef(new Map<number, number>());
  const swipeableRefs = useRef<
    Record<string, React.RefObject<SwipeableHandle | null>>
  >({});
  for (let index = 0; index < maxRenderedCardsCount; index++) {
    const isFirstCard = isInitialRenderDone && index === 0;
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

    const onLolPress = () => {
      const firstCardId = list[0]?.id;
      swipeableRefs.current[firstCardId]?.current?.swipeRight();
    };
    const onMehPress = () => {
      const firstCardId = list[0]?.id;
      swipeableRefs.current[firstCardId]?.current?.swipeLeft();
    };
    const onRelatePress = () => {
      const firstCardId = list[0]?.id;
      swipeableRefs.current[firstCardId]?.current?.doubleTap();
    };

    switch (itemData.bucket) {
      case 'two_x_memes_exhausted':
        renderedCard = <TwoXExhaustedCard isFirstCard={isFirstCard} />;
        break;
      case 'exhaustion_with_enough_profiles':
        renderedCard = <TwoXProfilesCard isFirstCard={isFirstCard} />;
        break;
      case 'exhaustion_prompt_for_purchase':
      case 'exhaustion_without_profiles':
      case 'user_per_day_exhaustion':
        renderedCard = (
          <LastMemeCard
            key={itemData.id}
            isFirstCard={isFirstCard}
            variant={itemData.bucket}
          />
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
      case 'first_insight_reveal':
        isSwipeDisabled = true;
        renderedCard = <PersonalityInsightsIntroCard isFirst={isFirstCard} />;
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
      case 'free_compliment_card':
        isSwipeDisabled = true;
        enableAfterDelay = true;
        renderedCard = <FreeComplimentsCard isFirstCard={isFirstCard} />;
        break;
      case 'profile_rating_intro_card':
        isSwipeDisabled = true;
        enableAfterDelay = true;
        renderedCard = <ProfileRatingIntroCard isFirstCard={isFirstCard} />;
        break;
      case 'shortcut_intro_card':
        renderedCard = <ShortcutIntroCard isFirstCard={isFirstCard} />;
        break;
      default:
        isSwipeDisabled = itemData.bucket === 'exhaustion';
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

    const renderedCardLayer = (
      <AnimatedCardWrapper isFirstCard={isFirstCard}>
        {itemData.isPromo ? (
          <PromoCard data={itemData} isFirst={isFirstCard} />
        ) : (
          renderedCard
        )}
      </AnimatedCardWrapper>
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

    if (!swipeableRefs.current[itemData.id]) {
      swipeableRefs.current[itemData.id] = createRef<SwipeableHandle>();
    }
    renderedCards.push(
      <Swipeable
        key={itemData.id}
        ref={swipeableRefs.current[itemData.id]}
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

const AnimatedCardWrapper = ({
  isFirstCard,
  children,
}: {
  isFirstCard: boolean;
  children: React.ReactNode;
}) => {
  const scaleValue = useRef(new Animated.Value(isFirstCard ? 1 : 0.85)).current;

  useEffect(() => {
    Animated.timing(scaleValue, {
      toValue: isFirstCard ? 1 : 0.85,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [isFirstCard, scaleValue]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleValue }],
      }}
    >
      {children}
    </Animated.View>
  );
};
