import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Dimensions, View } from 'react-native';
import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import {
  ReactNode,
  createRef,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useFetchReferralCard, useShortcutConfigInfo } from '@hooks';

// import AICompanionIntroCard from '../AICompanionIntroCard';
// import AiProfileIntroCard from '../AiProfileIntroCard';
import BlindDateSurveyCard from '../BlindDateSurveyCard';
import BoostIntroCard from '../BoostIntroCard/BoostIntroCard';
import { CompleteProfileCard } from '../CompleteProfileCard';
import { CuratedProfilesCard } from '../CuratedProfilesCard';
import ExpandMatchFilterCard from '../ExpandMatchFilterCard';
// import FreeComplimentsCard from '../FreeComplimentsCard';
import GlobalAiSearchIntroCard from '../../../Shortcut/components/GlobalAiSearchIntroCard';
import { InterestSelectionCard } from '../intrests';
import LastMemeCard from '../LastMemeCard';
import MemeCard from '../MemeCard';
import MemeExhaustionShortcutCard from '../MemeExhaustionShortcutCard';
import MemeOfficerHiringCard from '../MemeOfficerHiringCard';
import type { MemeSwipeAction } from '../../types';
import PersonalityInsightsIntroCard from '../PersonalityInsightsIntroCard';
import PokeIntroCard from '../../../SchmoozedYouMatches/components/PokeSection/PokeIntroCard';
// import { ProfileRatingIntroCard } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components';
import PromoCard from '../PromoCard';
import PromoteReferralCard from '../PromoteReferralCard';
import type { Props } from './types';
import ReligionSelectionCard from '../Religion/Religion';
import SexualWellnessCard from '../SexualWellnessCard';
import { ShortcutIntroCard } from '../../../Shortcut/components';
import { SwipeHandlerProvider } from '../../providers';
import { SwipeHandlerProviderValueContext } from '../../providers/SwipeHandlerProvider/SwipeHandlerProvider';
import Swipeable from '../Swipeable';
import TwoXExhaustedCard from '../TwoXExhaustedCard';
import TwoXProfilesCard from '../TwoXProfilesCard';
import styles from './styles';
import { MatchMakerIntroCard } from '../MatchMakerIntroCard';
import UgcDiscontinuationCard from '../UgcDiscontinuationCard/UgcDiscontinuationCard';
import LanguageNudgeCard from '../LanguageNudgeCard/LanguageNudgeCard';
import SmokingNudgeCard from '../SmokingNudgeCard/SmokingNudgeCard';
import DrinkingNudgeCard from '../DrinkingNudgeCard/DrinkingNudgeCard';
import ReligionNudgeCard from '../ReligionNudgeCard/ReligionNudgeCard';

const memeExhaustBucketList: string[] = [
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
];
const SCREEN_WIDTH = Dimensions.get('screen').width;
const X_CUTOFF = SCREEN_WIDTH * 0.1;
const Y_CUTOFF = 30;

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
  const maxRenderedCardsCount = Math.min(list.length, MAX_RENDERED_MEMES);
  const swipeHandlerData = useContext(SwipeHandlerProviderValueContext);
  const playbackTimeMap = useRef(new Map<number, number>());
  const swipeableRefs = useRef<
    Record<string, React.RefObject<SwipeableHandle | null>>
  >({});

  const { eligiblePlans } = useShortcutConfigInfo();
  const { data: referralCardData } = useFetchReferralCard();
  // Memoize callback generators to prevent recreation on each render
  const createHandlers = useCallback(
    (itemData: MemeSwipeableItem | PromoSwipeableItem) => {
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
            referral_ab_exp_variant: referralCardData?.userVariant ?? '',
            invited_count:
              referralCardData?.progressBarDetails?.invitedCount ?? 0,
            max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
            referral_reward_eligible: referralCardData?.isEligible ?? false,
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
        playbackTimeMap.current.set(itemData.id, time);
      };

      return {
        sharePressHandler,
        onHandleNamePress,
        onPressKnowMore,
        longPressHandler,
        setTotalPlayBackTime,
      };
    },
    [
      referralCardData?.userVariant,
      referralCardData?.progressBarDetails?.invitedCount,
      referralCardData?.progressBarDetails?.maxCount,
      referralCardData?.isEligible,
      onSharePress,
      onTapHandleName,
      onPressMemeOfficerCard,
      onLongPress,
    ]
  );

  // Memoize button handlers to avoid recreation
  const firstCardId = list[0]?.id;
  const buttonHandlers = useMemo(
    () => ({
      onLolPress: () => {
        swipeableRefs.current[firstCardId]?.current?.swipeRight();
      },
      onMehPress: () => {
        swipeableRefs.current[firstCardId]?.current?.swipeLeft();
      },
      onRelatePress: () => {
        swipeableRefs.current[firstCardId]?.current?.doubleTap();
      },
    }),
    [firstCardId]
  );

  // Memoize the slice of cards to render
  const cardsToRender = useMemo(
    () => list.slice(0, maxRenderedCardsCount),
    [list, maxRenderedCardsCount]
  );

  cardsToRender.forEach((itemData) => {
    if (!swipeableRefs.current[itemData.id]) {
      swipeableRefs.current[itemData.id] = createRef<SwipeableHandle>();
    }
  });

  return (
    <View style={styles.wrapper}>
      {cardsToRender.map((itemData, index) => (
        <MemoizedCard
          key={itemData.id}
          buttonHandlers={buttonHandlers}
          createHandlers={createHandlers}
          hideButtons={hideButtons ?? false}
          index={index}
          isFirstCard={Boolean(isInitialRenderDone && index === 0)}
          isShortcutPlanAvailable={eligiblePlans.length > 0}
          itemData={itemData}
          maxRenderedCardsCount={maxRenderedCardsCount}
          openReferralSheet={openReferralSheet}
          playbackTimeMap={playbackTimeMap}
          swipeHandlerData={swipeHandlerData ?? { isSwiping: false }}
          swipeableRefs={swipeableRefs}
          onSwipe={onSwipe}
        />
      ))}
    </View>
  );
};

const CardStackWithSwipeHandler = (props: Props) => {
  return (
    <SwipeHandlerProvider>
      <CardStack {...props} />
    </SwipeHandlerProvider>
  );
};

export default CardStackWithSwipeHandler;

const MemoizedCard = memo(
  ({
    itemData,
    index,
    isFirstCard,
    hideButtons,
    swipeHandlerData,
    buttonHandlers,
    openReferralSheet,
    onSwipe,
    playbackTimeMap,
    swipeableRefs,
    maxRenderedCardsCount,
    createHandlers,
    isShortcutPlanAvailable,
  }: {
    itemData: MemeSwipeableItem | PromoSwipeableItem;
    index: number;
    isFirstCard: boolean;
    hideButtons: boolean;
    swipeHandlerData: { isSwiping?: boolean };
    buttonHandlers: {
      onLolPress: () => void;
      onMehPress: () => void;
      onRelatePress: () => void;
    };
    openReferralSheet: () => void;
    onSwipe: (args: {
      action: MemeSwipeAction;
      data: MemeSwipeableItem | PromoSwipeableItem;
      shownAt: Date;
      videoPlaybackTime?: number;
    }) => void;
    playbackTimeMap: React.MutableRefObject<Map<number, number>>;
    swipeableRefs: React.MutableRefObject<
      Record<string, React.RefObject<SwipeableHandle | null>>
    >;
    maxRenderedCardsCount: number;
    createHandlers: (itemData: MemeSwipeableItem | PromoSwipeableItem) => {
      sharePressHandler: (a: boolean, b: boolean) => void;
      onHandleNamePress: () => void;
      onPressKnowMore: () => void;
      longPressHandler: () => void;
      setTotalPlayBackTime: (time: number) => void;
    };
    isShortcutPlanAvailable: boolean;
  }) => {
    const handlers = useMemo(
      () => createHandlers(itemData),
      [createHandlers, itemData]
    );
    const {
      sharePressHandler,
      onHandleNamePress,
      onPressKnowMore,
      longPressHandler,
      setTotalPlayBackTime,
    } = handlers;
    const {
      enableAfterDelay,
      isSwipeDisabled,
      renderedCard,
      isDoubleTapDisabled,
    } = useMemo(() => {
      let enableAfterDelay = false;
      let isSwipeDisabled =
        memeExhaustBucketList.includes(itemData.bucket) || index !== 0;
      let renderedCard: ReactNode;
      let isDoubleTapDisabled = true;

      switch (itemData.bucket) {
        case 'two_x_memes_exhausted':
          {
            renderedCard = isShortcutPlanAvailable ? (
              <MemeExhaustionShortcutCard
                bucket_name={itemData.bucket}
                exhaustionLimit={itemData.promoMeta?.exhaustionLimit}
                isFirstCard={isFirstCard}
              />
            ) : (
              <TwoXExhaustedCard
                bucket_name={itemData.bucket}
                exhaustionLimit={itemData.promoMeta?.exhaustionLimit}
                isFirstCard={isFirstCard}
              />
            );
          }
          break;
        case 'exhaustion_with_enough_profiles':
          renderedCard = (
            <TwoXProfilesCard
              bucket_name={itemData.bucket}
              exhaustionLimit={itemData.promoMeta?.exhaustionLimit}
              isFirstCard={isFirstCard}
            />
          );
          break;
        case 'exhaustion_prompt_for_purchase':
        case 'exhaustion_without_profiles':
        case 'user_per_day_exhaustion':
          renderedCard = (
            <LastMemeCard
              key={itemData.id}
              bucket_name={itemData.bucket}
              exhaustionLimit={itemData.promoMeta?.exhaustionLimit}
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
        // case 'free_compliment_card':
        //   isSwipeDisabled = true;
        //   enableAfterDelay = true;
        //   renderedCard = <FreeComplimentsCard isFirstCard={isFirstCard} />;
        //   break;
        // case 'profile_rating_intro_card':
        //   isSwipeDisabled = true;
        //   enableAfterDelay = true;
        //   renderedCard = <ProfileRatingIntroCard isFirstCard={isFirstCard} />;
        //   break;
        case 'shortcut_intro_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <ShortcutIntroCard isFirstCard={isFirstCard} />;
          break;
        case 'intrest_selection_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <InterestSelectionCard isFirstCard={isFirstCard} />;
          break;
        case 'religion_selection_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <ReligionSelectionCard isFirstCard={isFirstCard} />;
          break;
        case 'global_ai_search_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <GlobalAiSearchIntroCard isFirstCard={isFirstCard} />;
          break;
        case 'expand_match_filter_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <ExpandMatchFilterCard isFirstCard={isFirstCard} />;
          break;
        case 'poke_intro_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <PokeIntroCard isFirstCard={isFirstCard} />;
          break;
        case 'boost_intro_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <BoostIntroCard isFirstCard={isFirstCard} />;
          break;
        // case 'ai_for_profile_card':
        //   isSwipeDisabled = true;
        //   enableAfterDelay = true;
        //   renderedCard = <AiProfileIntroCard isFirstCard={isFirstCard} />;
        //   break;
        // case 'ai_companion_intro_card':
        //   isSwipeDisabled = true;
        //   enableAfterDelay = true;
        //   renderedCard = <AICompanionIntroCard isFirstCard={isFirstCard} />;
        //   break;
        case 'blind_date_survey_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <BlindDateSurveyCard isFirstCard={isFirstCard} />;
          break;
        case 'curated_profiles_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <CuratedProfilesCard isFirstCard={isFirstCard} />;
          break;
        case 'match_maker_intro':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <MatchMakerIntroCard isFirstCard={isFirstCard} />;
          break;
        case 'ugc_discontinuation':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <UgcDiscontinuationCard isFirstCard={isFirstCard} />;
          break;
        case 'language_nudge_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <LanguageNudgeCard isFirstCard={isFirstCard} />;
          break;
        case 'smoking_nudge_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <SmokingNudgeCard isFirstCard={isFirstCard} />;
          break;
        case 'drinking_nudge_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <DrinkingNudgeCard isFirstCard={isFirstCard} />;
          break;
        case 'religion_nudge_card':
          isSwipeDisabled = true;
          enableAfterDelay = true;
          renderedCard = <ReligionNudgeCard isFirstCard={isFirstCard} />;
          break;
        default:
          isSwipeDisabled = itemData.bucket === 'exhaustion';
          isDoubleTapDisabled = false;
          renderedCard = (
            <MemeCard
              data={itemData as MemeSwipeableItem}
              hideButtons={hideButtons}
              isFirst={isFirstCard}
              isSwiping={swipeHandlerData?.isSwiping ?? false}
              setTotalPlayBackTime={setTotalPlayBackTime}
              swipeCutoffX={X_CUTOFF}
              swipeCutoffY={Y_CUTOFF}
              onLolPress={buttonHandlers.onLolPress}
              onLongPress={longPressHandler}
              onMehPress={buttonHandlers.onMehPress}
              onRelatePress={buttonHandlers.onRelatePress}
              onSharePress={sharePressHandler}
              onTapHandleName={onHandleNamePress}
            />
          );
          break;
      }

      return {
        enableAfterDelay,
        isSwipeDisabled,
        renderedCard,
        isDoubleTapDisabled,
      };
    }, [
      itemData,
      index,
      isFirstCard,
      openReferralSheet,
      onPressKnowMore,
      hideButtons,
      swipeHandlerData?.isSwiping,
      setTotalPlayBackTime,
      buttonHandlers.onLolPress,
      buttonHandlers.onMehPress,
      buttonHandlers.onRelatePress,
      longPressHandler,
      sharePressHandler,
      onHandleNamePress,
      isShortcutPlanAvailable,
    ]);

    const swipeHandler = useCallback(
      (action: MemeSwipeAction) => {
        onSwipe({
          action,
          data: itemData,
          shownAt: new Date(),
          videoPlaybackTime: playbackTimeMap.current.get(itemData.id),
        });
      },
      [onSwipe, itemData, playbackTimeMap]
    );

    return (
      <Swipeable
        key={itemData.id}
        ref={swipeableRefs.current[itemData.id]}
        enableAfterDelay={enableAfterDelay}
        isEnabled={!isSwipeDisabled}
        isFirstCard={isFirstCard}
        isRelateDisabled={hideButtons || isDoubleTapDisabled}
        position={index}
        totalCards={maxRenderedCardsCount}
        xCutoff={X_CUTOFF}
        yCutoff={Y_CUTOFF}
        onSwipe={swipeHandler}
      >
        <AnimatedCardWrapper isFirstCard={isFirstCard}>
          {itemData.isPromo ? (
            <PromoCard data={itemData} isFirst={isFirstCard} />
          ) : (
            renderedCard
          )}
        </AnimatedCardWrapper>
      </Swipeable>
    );
  }
);
MemoizedCard.displayName = 'MemoizedCard';

const AnimatedCardWrapper = memo(
  ({
    isFirstCard,
    children,
  }: {
    isFirstCard: boolean;
    children: React.ReactNode;
  }) => {
    const scaleValue = useSharedValue(isFirstCard ? 1 : 0.85);

    useEffect(() => {
      scaleValue.value = withSpring(isFirstCard ? 1 : 0.85, {
        damping: 15,
        stiffness: 150,
        mass: 0.8,
      });
    }, [isFirstCard, scaleValue]);

    const animatedStyle = useAnimatedStyle(
      () => ({
        transform: [{ scale: scaleValue.value }],
      }),
      [scaleValue]
    );

    return <Animated.View style={animatedStyle}>{children}</Animated.View>;
  },
  (prevProps, nextProps) => {
    return prevProps.isFirstCard === nextProps.isFirstCard;
  }
);

AnimatedCardWrapper.displayName = 'AnimatedCardWrapper';
