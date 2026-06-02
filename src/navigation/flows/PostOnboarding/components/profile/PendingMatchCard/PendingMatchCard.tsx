import * as Haptics from 'expo-haptics';

import {
  // AiComplimentNudgeSheet,
  CardContent,
  Fab,
  FreeComplimentSheet,
} from './components';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import AnimatedPicTileHeader, {
  AnimatedPicTileStickyHeader,
} from '../AnimatedPicTileHeader';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  ScrollIndicator,
  Show,
  StyledText,
} from '@components';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import {
  MatchSuggestionScreenNavigationProp,
  // isMatchRecNudgeShown,
  // setMatchRecNudgeShown,
} from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import type { PendingMatchRef, Props } from './types';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useInitDataMutation,
  useSchmoozedYouCache,
  useScrollPercent,
  useUndoProfileQuery,
  useUserDetailsQuery,
} from '@hooks';

import { ActionModal } from './components';
import { EventEmitter } from 'events';
import FastImage from '@d11/react-native-fast-image';
import { PurchasableGroupTypes } from '@types';
import { ScrollHandlerProvider } from '@navigation/flows/PostOnboarding/providers';
import { ScrollHandlerProviderValueContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { useMatchRecEligibleNudgeTrigger } from '@navigation/flows/PostOnboarding/utils';
import { useNavigation } from '@react-navigation/native';

export const pendingMatchCardScrollEventEmitter = new EventEmitter();

const PendingMatchCard = forwardRef<PendingMatchRef, Props>(
  (
    {
      data,
      variant,
      onAction,
      openUgcSheet,
      openVerifiedSheet,
      onReportPress,
      switchToCustomState,
      matchType,
      profileNudgePrompted = false,
      startTime = 0,
      backgroundTime = 0,
      onPressCompliment,
      show2xBlocker,
      onSupervibePress,
      profileID,
      forShortcut = false,
      isPokeProfile,
      onPressPopularTag,
      isUndoProfile,
      onClosePress,
      undoFrom,
      isFromAiSearch,
      screenType,
      analyticsProps = {},
      onPressMatchMakerInfo,
    },
    ref
  ) => {
    const scrollRef = useRef<ScrollView>(null);
    const matchRecBottomSheetRef = useRef<BottomSheetRef>(null);

    const [yOffset, setYOffset] = useState(0);
    const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

    const scrollFunctions = useContext(ScrollHandlerProviderValueContext);
    const { data: purchasedItemsDetails } = useFetchAvailableItems();

    const { data: syCacheData } = useSchmoozedYouCache({
      select: (data) => ({
        recentMatches: data.recentMatches,
      }),
    });

    const { data: showPositiveReactionNudge } = useFetchInitData({
      select: (data) => data.showPositiveReactionNudge,
    });

    const { data: config } = useFetchInitData();
    const recentMatches = useMemo(() => {
      if (!syCacheData?.recentMatches) return [];
      return syCacheData.recentMatches;
    }, [syCacheData?.recentMatches]);

    const { data: userDetails } = useUserDetailsQuery({});
    const showAICompliment = useMemo(() => {
      return (
        matchType === 'pending' && (config?.isAiComplimentEnabled ?? false)
      );
    }, [config?.isAiComplimentEnabled, matchType]);
    // const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);
    // const onTapUseAiCompliment = () => {
    //   aiComplimentGuideSheetRef.current?.dismiss();
    //   complimentMatch(true);
    // };

    const totalUndosLeft =
      purchasedItemsDetails?.itemsAvailable?.undoSnooze ?? 0;
    const undoInfo = useUndoProfileQuery({});
    const latestUndoProfile = undoInfo?.shortcut;
    const undoVariant = undoInfo?.userVariant;

    const flowName =
      screenType === 'U1_ORACLE_CURATED_PENDING' ||
      screenType === 'U1_ORACLE_CURATED_REVEAL'
        ? 'match_maker'
        : null;
    const commonMixPanelProperties = useMemo(() => {
      const isRecentMatch = recentMatches.some(
        (match) =>
          match.otherUserProfile.userId === data.otherUserProfile.userId
      );
      const profileData = data?.otherUserProfile;
      const noOfInterests = profileData?.userInterests?.length ?? 0;
      const noOfInsights = profileData?.userMemeInsights?.length ?? 0;
      if (!profileData) return {};
      const myZodiac = userDetails?.sunsign ?? '';
      const u2Zodiac = profileData?.sunsign ?? '';
      const areZodiacsSame =
        myZodiac && u2Zodiac
          ? myZodiac.toLowerCase() === u2Zodiac.toLowerCase()
            ? 'yes'
            : 'no'
          : 'NA';
      return {
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        profile_completion: profileData?.profileCompletionPercentage ?? 0,
        profile_verified: profileData?.isProfileVerified ?? false,
        photo_count: profileData?.userMedia?.length ?? 0,
        prompt_count: profileData?.bioPromptResponses?.length ?? 0,
        otherUserId: profileData?.userId ?? -1,
        myUserId: userDetails?.userId ?? -1,
        myGender: userDetails?.gender ?? '',
        otherUserGender: profileData?.gender ?? '',
        interest_section_present: noOfInterests > 0 ? 'yes' : 'no',
        insight_section_present: noOfInsights > 0 ? 'yes' : 'no',
        is_popular_profile:
          profileData?.popularProfileMeta?.isPopularProfile ?? false,
        popular_profile_nudge_shown: profileNudgePrompted,
        other_profile_likeness: profileData?.likeabilityPercentage ?? 0,
        reactions_on_other_profile: profileData?.matchActionOnUserCount ?? 0,
        tag_name: isRecentMatch
          ? 'new_match'
          : profileData?.activityStatus
          ? 'active_match'
          : undefined,
        premium_interaction: data?.matchUserActions?.isSuperliked
          ? 'superliked'
          : data?.matchUserActions?.compliments?.length > 0
          ? 'complimented'
          : undefined,
        matchType:
          variant == 'blue'
            ? 'schmoozed_you'
            : matchType === 'pending'
            ? 'match_rec'
            : 'u1_match_rec',
        from_shortcut: forShortcut,
        is_snoozed_profile: isUndoProfile,
        undo_balance: totalUndosLeft,
        undo_button_state: isUndoProfile
          ? 'NA'
          : latestUndoProfile
          ? 'enabled'
          : 'disabled',
        undo_ab_exp_variant: undoVariant,
        user_zodiac: myZodiac || 'not visible',
        other_user_zodiac: u2Zodiac || 'not visible',
        are_zodiacs_same: areZodiacsSame,
        ab_exp: 'quick_action_button',
        ab_exp_var: config?.matchreactionFabVariant ?? 'A',
        ...(flowName ? { flow: flowName } : {}),
      };
    }, [
      config?.matchreactionFabVariant,
      flowName,
      isUndoProfile,
      recentMatches,
      data.otherUserProfile,
      data?.matchUserActions?.isSuperliked,
      data?.matchUserActions?.compliments?.length,
      variant,
      userDetails?.sunsign,
      userDetails?.userId,
      userDetails?.gender,
      profileNudgePrompted,
      matchType,
      forShortcut,
      totalUndosLeft,
      latestUndoProfile,
      undoVariant,
    ]);

    // const { isNudgeEligible, markNudgeShown, skipProfileForType } =
    const { skipProfileForType } = useMatchRecEligibleNudgeTrigger();

    const floatingButtonOpacity = useSharedValue(1);
    const actionModalOpacity = useSharedValue(0);
    const showActionModal = () => {
      actionModalOpacity.value = 1;
    };
    const hideActionModal = useCallback(() => {
      actionModalOpacity.value = withTiming(0, { duration: 100 });
    }, [actionModalOpacity]);

    const [isPovCardVisible, setIsPovCardVisible] = useState(false);
    const [contentHeight, setContentHeight] = useState(0);
    const [povCardDimensions, setPovCardDimensions] = useState({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });
    const [actionButtonY, setActionButtonY] = useState(0);
    const { scrollPercent, updateScrollPercent } = useScrollPercent({
      onUpdate: (percent, _, offsetY) => {
        const notVisible = povCardDimensions.y + povCardDimensions.height * 0.7;
        const minHeight = povCardDimensions.height * 0.65;
        const shouldBeVisible =
          notVisible >= offsetY &&
          contentHeight + offsetY > minHeight + povCardDimensions.y;
        if (shouldBeVisible != isPovCardVisible) {
          setIsPovCardVisible(shouldBeVisible);
        }
        const isVisible = contentHeight + offsetY < actionButtonY;
        floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
          duration: 100,
        });
      },
    });

    const navigateToPricing = useCallback(
      (groupType: PurchasableGroupTypes) => {
        navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType,
            isSwipeable: false,
            source: profileNudgePrompted
              ? forShortcut
                ? 'Shortcut Profile | Popular Nudge'
                : 'U1 Profile | Popular Nudge'
              : forShortcut
              ? 'Shortcut Profile'
              : 'U1 Profile',
            otherUserId: data.otherUserProfile.userId,
          },
        });
      },
      [
        data.otherUserProfile.userId,
        forShortcut,
        navigate,
        profileNudgePrompted,
      ]
    );
    const { getCommonProperties } = useGlobalAiSearchEvents();
    const logMatchEvent = useCallback(
      (
        eventType: EventEnum,
        eventName: string,
        properties?: Record<string, unknown>
      ) => {
        const time_spent =
          startTime > 0
            ? Math.floor(
                Math.max(Date.now() - startTime - backgroundTime, 0) / 1000
              )
            : 0;
        AnalyticsManager.logEvent({
          eventType,
          eventName,
          properties: {
            ...getCommonProperties(),
            ...commonMixPanelProperties,
            ...(properties ?? {}),
            ...analyticsProps,
            time_spent,
            ai_search_type:
              screenType === 'U1_ORACLE_CURATED_PENDING' ||
              screenType === 'U1_ORACLE_CURATED_REVEAL' ||
              screenType === 'U1_AI_SEARCH_REVEAL' ||
              screenType === 'U1_AI_SEARCH_PENDING'
                ? 'GLOBAL_SEARCH'
                : isFromAiSearch
                ? 'MATCH_SEARCH'
                : '',
            is_revealed_profile:
              screenType === 'U1_ORACLE_CURATED_PENDING' ||
              screenType === 'U1_ORACLE_CURATED_REVEAL' ||
              screenType === 'U1_AI_SEARCH_REVEAL' ||
              screenType === 'U1_AI_SEARCH_PENDING',
          },
        });
      },
      [
        backgroundTime,
        commonMixPanelProperties,
        getCommonProperties,
        isFromAiSearch,
        screenType,
        startTime,
        analyticsProps,
      ]
    );

    const openUndoPurchase = useCallback(() => {
      navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'UNDO_SNOOZE',
          isSwipeable: false,
          source: undoFrom === 'shortcut' ? 'Shortcut screen' : 'Meme Card',
        },
      });
    }, [navigate, undoFrom]);
    const { getCommonProperties: globalAiSearchCommonProperties } =
      useGlobalAiSearchEvents();
    const superVibeMatch = useCallback(
      async (floatingButton: boolean) => {
        if (show2xBlocker && onSupervibePress) {
          onSupervibePress();
          return;
        }
        logMatchEvent(EventEnum.MatchRecCard, 'Superlike Button', {
          isFloatingButton: floatingButton,
          ai_search_type:
            screenType === 'U1_ORACLE_CURATED_PENDING' ||
            screenType === 'U1_ORACLE_CURATED_REVEAL' ||
            screenType === 'U1_AI_SEARCH_REVEAL' ||
            screenType === 'U1_AI_SEARCH_PENDING'
              ? 'GLOBAL_SEARCH'
              : isFromAiSearch
              ? 'MATCH_SEARCH'
              : '',
          is_revealed_profile:
            screenType === 'U1_ORACLE_CURATED_PENDING' ||
            screenType === 'U1_ORACLE_CURATED_REVEAL' ||
            screenType === 'U1_AI_SEARCH_REVEAL' ||
            screenType === 'U1_AI_SEARCH_PENDING',
          ...globalAiSearchCommonProperties(),
          has_superlike_balance:
            purchasedItemsDetails?.itemsAvailable?.superlike ?? 0 > 0,
          fromPopularProfileNudge: profileNudgePrompted,
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (isUndoProfile && totalUndosLeft < 1) {
          openUndoPurchase();
          return;
        }
        if (purchasedItemsDetails?.itemsAvailable?.superlike ?? 0 > 0) {
          onAction('superlike');
        } else {
          navigateToPricing('SUPERLIKE');
        }
      },
      [
        show2xBlocker,
        onSupervibePress,
        logMatchEvent,
        screenType,
        isFromAiSearch,
        globalAiSearchCommonProperties,
        purchasedItemsDetails?.itemsAvailable?.superlike,
        profileNudgePrompted,
        isUndoProfile,
        totalUndosLeft,
        openUndoPurchase,
        onAction,
        navigateToPricing,
      ]
    );
    const schmoozeMatch = useCallback(
      (floatingButton: boolean) => {
        logMatchEvent(EventEnum.MatchRecCard, 'Schmooze Button', {
          isFloatingButton: floatingButton,
          is_revealed_profile:
            screenType === 'U1_ORACLE_CURATED_PENDING' ||
            screenType === 'U1_ORACLE_CURATED_REVEAL' ||
            screenType === 'U1_AI_SEARCH_REVEAL' ||
            screenType === 'U1_AI_SEARCH_PENDING',
          ai_search_type:
            screenType === 'U1_ORACLE_CURATED_PENDING' ||
            screenType === 'U1_ORACLE_CURATED_REVEAL' ||
            screenType === 'U1_AI_SEARCH_REVEAL' ||
            screenType === 'U1_AI_SEARCH_PENDING'
              ? 'GLOBAL_SEARCH'
              : isFromAiSearch
              ? 'MATCH_SEARCH'
              : '',
          ...getCommonProperties(),
          ...globalAiSearchCommonProperties(),
          ...getCommonProperties(),
        });

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        hideActionModal();
        if (switchToCustomState) {
          primitiveStorage.set(
            MetaInfoStorageKeys.TempMatchCountSnapshot,
            MemeSwipeCountManager.swipeCount
          );
        }
        onAction('schmooze');
      },
      [
        getCommonProperties,
        globalAiSearchCommonProperties,
        hideActionModal,
        isFromAiSearch,
        logMatchEvent,
        onAction,
        screenType,
        switchToCustomState,
      ]
    );

    // const onCloseComplimentScreen = useCallback(() => {
    //   if (showAICompliment) {
    //     const showModal =
    //       !isMatchRecNudgeShown &&
    //       isNudgeEligible('AI_COMPLIMENT', data.otherUserProfile.userId);
    //     if (showModal) {
    //       setMatchRecNudgeShown(true);
    //       markNudgeShown('AI_COMPLIMENT', data.otherUserProfile.userId);
    //       aiComplimentGuideSheetRef.current?.present();
    //     }
    //   }
    // }, [
    //   isNudgeEligible,
    //   showAICompliment,
    //   data.otherUserProfile.userId,
    //   markNudgeShown,
    // ]);

    const complimentMatch = (fromAi: boolean) => {
      if (show2xBlocker) {
        if (onPressCompliment) onPressCompliment();
      } else {
        if (showAICompliment) {
          skipProfileForType('AI_COMPLIMENT', data.otherUserProfile.userId);
        }
        if (isUndoProfile && totalUndosLeft < 1) {
          openUndoPurchase();
          return;
        }
        navigate('Compliment', {
          startTime: Math.max(startTime - backgroundTime, 0),
          section: 'PHOTO_DUMP',
          index: 0,
          nudgePrompted: profileNudgePrompted,
          flow: 'normal',
          profileID,
          userProfile: forShortcut ? data : undefined,
          // onClose: onCloseComplimentScreen,
          aiSearchProfile: isFromAiSearch ? data : undefined,
          fromAICompliment: fromAi,
          sourceName: profileNudgePrompted
            ? forShortcut
              ? 'Shortcut Profile | Popular Nudge'
              : 'U1 Profile | Popular Nudge'
            : forShortcut
            ? 'Shortcut Profile'
            : 'U1 Profile',
          undoFrom: undoFrom,
          undoProfile: isUndoProfile ? data : undefined,
        });
      }
    };

    const snoozeMatch = async (floatingButton: boolean) => {
      logMatchEvent(EventEnum.MatchRecCard, 'Snooze Button', {
        isFloatingButton: floatingButton,
        ai_search_type:
          screenType === 'U1_ORACLE_CURATED_PENDING' ||
          screenType === 'U1_ORACLE_CURATED_REVEAL' ||
          screenType === 'U1_AI_SEARCH_REVEAL' ||
          screenType === 'U1_AI_SEARCH_PENDING'
            ? 'GLOBAL_SEARCH'
            : isFromAiSearch
            ? 'MATCH_SEARCH'
            : '',
        is_revealed_profile:
          screenType === 'U1_ORACLE_CURATED_PENDING' ||
          screenType === 'U1_ORACLE_CURATED_REVEAL' ||
          screenType === 'U1_AI_SEARCH_REVEAL' ||
          screenType === 'U1_AI_SEARCH_PENDING',
        ...globalAiSearchCommonProperties(),
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      hideActionModal();
      onAction('snooze');
    };

    const actionModalStyle = useAnimatedStyle(() => {
      return {
        display: actionModalOpacity.value === 0 ? 'none' : 'flex',
        opacity: actionModalOpacity.value,
      };
    }, []);

    const scrollToTop = useCallback((animated: boolean) => {
      scrollRef.current?.scrollTo({ y: 0, animated });
    }, []);

    const onPressHeader = useCallback(() => {
      if (
        data.matchUserActions.compliments.length > 0 ||
        data.matchUserActions.pokeNote
      ) {
        scrollToTop(true);
      } else {
        if (matchRecBottomSheetRef.current) {
          matchRecBottomSheetRef.current.present();
        }
      }
    }, [
      data.matchUserActions.compliments.length,
      data.matchUserActions.pokeNote,
      scrollToTop,
    ]);

    useImperativeHandle(
      ref,
      () => {
        return {
          supervibeMatch: () => superVibeMatch(true),
          navigateToPricing,
          scrollToTop: (animated: boolean) => {
            scrollRef.current?.scrollTo({ y: 0, animated });
          },
          handleModalToggle: () => {
            if (actionModalOpacity.value === 1) {
              hideActionModal();
            }
          },
        };
      },
      [
        actionModalOpacity.value,
        hideActionModal,
        navigateToPricing,
        superVibeMatch,
        scrollRef,
      ]
    );

    const onScrollBeginDrag = useCallback(() => {
      if (scrollFunctions?.collapseHeader) {
        scrollFunctions.collapseHeader();
      }
      hideActionModal();
    }, [hideActionModal, scrollFunctions]);

    const onScrollEndDrag = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!scrollFunctions?.expandHeader) return;
        const currentOffset = e.nativeEvent.contentOffset.y;

        if (yOffset == 0 && currentOffset <= 0) {
          if (scrollFunctions?.expandHeader) {
            AnalyticsManager.logEvent({
              eventName: 'Expand Compliment Card',
              eventType: EventEnum.MatchRecCard,
              properties: { action: 'drag' },
            });
            scrollFunctions.expandHeader();
          }
        }
      },
      [scrollFunctions, yOffset]
    );

    const onMomentumScrollEnd = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        pendingMatchCardScrollEventEmitter.emit('scrollEnd', e);
        setYOffset(Math.max(e.nativeEvent.contentOffset.y, 0));
        const yScroll = e.nativeEvent.contentOffset.y;
        if (yScroll <= 0) {
          scrollFunctions?.expandHeader();
        }
      },
      [scrollFunctions]
    );

    const onPressFab = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FabNew,
        eventName: 'button clicked',
        properties: {
          from: variant === 'green' ? 'PR' : 'SY',
        },
      });
      showActionModal();
    };

    const showAnimatedHeader = useMemo(() => {
      if (data.matchUserActions.pokeNote) return true;
      else if (data.matchUserActions.compliments.length > 0) return true;
      const isU1MatchRec = matchType === 'schmooze';

      return isU1MatchRec && !showPositiveReactionNudge;
    }, [
      data.matchUserActions.compliments.length,
      data.matchUserActions.pokeNote,
      matchType,
      showPositiveReactionNudge,
    ]);

    const onPressMatchRec = useCallback(() => {
      matchRecBottomSheetRef.current?.present();
    }, [matchRecBottomSheetRef]);

    const freeComplimentAddedSheetRef = useRef<BottomSheetRef>(null);
    const { mutate: initData } = useInitDataMutation();

    const showHeader = useMemo(() => {
      return (
        (config?.userAppConfig?.isFreeComplimentAvailable ?? false) &&
        !(config?.userAppConfig?.shownFreeComplimentAddedHeader ?? false)
      );
    }, [
      config?.userAppConfig?.isFreeComplimentAvailable,
      config?.userAppConfig?.shownFreeComplimentAddedHeader,
    ]);
    const [showFreeCompliment, setShowFreeCompliment] = useState(false);
    const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);
    useEffect(() => {
      setShowFreeCompliment(
        variant === 'green' && showHeader && !isPokeProfile
      );
    }, [isPokeProfile, showHeader, variant]);

    const onPressCloseFreeComp = () => {
      setShowFreeCompliment(false);
      initData({ shownFreeComplimentAddedHeader: true });
    };
    const onPressFreeCompText = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.freeComplimentBS,
        eventName: 'Appeared',
      });
      freeComplimentAddedSheetRef.current?.present();
    };

    const toggleHeaderExpand = useCallback(() => {
      setIsHeaderExpanded((prev) => !prev);
    }, []);
    const onMomentumScrollBegin = useCallback(() => {
      pendingMatchCardScrollEventEmitter.emit('scrollStart');
    }, []);

    const _setContentHeight = useCallback((e: LayoutChangeEvent) => {
      setContentHeight(e.nativeEvent.layout.height);
    }, []);
    return (
      <Reanimated.View
        style={[
          styles.wrapper,
          {
            backgroundColor:
              variant === 'blue'
                ? colors.background.arcticBlue
                : colors.common.transparent,
          },
        ]}
      >
        <Show when={showFreeCompliment}>
          <Pressable
            style={styles.freeComplimentHeader}
            onPress={onPressFreeCompText}
          >
            <FastImage
              source={require('@images/match-recommendation-screen/thunder.webp')}
              style={styles.complimentIcon}
            />
            <StyledText style={styles.freeComplimentText} variant="b2-m">
              Use your free compliment
            </StyledText>
            <Pressable style={styles.crossIcon} onPress={onPressCloseFreeComp}>
              <CrossIcon color={colors.common.white} size={20} />
            </Pressable>
          </Pressable>
        </Show>
        <Show when={showAnimatedHeader}>
          <AnimatedPicTileStickyHeader
            isExpanded={isHeaderExpanded}
            isSuperliked={data.matchUserActions.isSuperliked}
            name={data.otherUserProfile.firstName}
            pokeNote={data.matchUserActions.pokeNote}
            variant={variant}
            compliment={
              data.matchUserActions.compliments.length > 0
                ? data.matchUserActions.compliments[0]
                : null
            }
            onPressHeader={onPressHeader}
            onToggleExpand={toggleHeaderExpand}
          />
        </Show>
        <ScrollView
          ref={scrollRef}
          bounces={false}
          scrollEventThrottle={8}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: isPokeProfile ? dimensions[10] : undefined,
          }}
          onLayout={_setContentHeight}
          onMomentumScrollBegin={onMomentumScrollBegin}
          onMomentumScrollEnd={onMomentumScrollEnd}
          onScroll={updateScrollPercent}
          onScrollBeginDrag={onScrollBeginDrag}
          onScrollEndDrag={onScrollEndDrag}
          onTouchStart={hideActionModal}
        >
          <Show when={showAnimatedHeader}>
            <AnimatedPicTileHeader
              isExpanded={isHeaderExpanded}
              pokeNote={data.matchUserActions.pokeNote}
              variant={variant}
              compliment={
                data.matchUserActions.compliments.length > 0
                  ? data.matchUserActions.compliments[0]
                  : null
              }
            />
          </Show>
          <CardContent
            backgroundTime={backgroundTime}
            data={data}
            forShortcut={forShortcut}
            forUndo={isUndoProfile}
            isFromAiSearch={isFromAiSearch}
            isPokeProfile={isPokeProfile}
            isPovCardVisible={isPovCardVisible}
            matchType={matchType}
            openUgcSheet={openUgcSheet}
            openVerifiedSheet={openVerifiedSheet}
            profileID={profileID}
            profileNudgePrompted={profileNudgePrompted}
            schmoozeMatch={() => schmoozeMatch(false)}
            scrollPercent={scrollPercent}
            setActionButtonY={setActionButtonY}
            setPovCardDimensions={setPovCardDimensions}
            show2xBlocker={show2xBlocker}
            snoozeMatch={() => snoozeMatch(false)}
            startTime={startTime}
            superVibeMatch={() => superVibeMatch(false)}
            undoFrom={undoFrom}
            variant={variant}
            onClosePress={onClosePress}
            onPressCompliment={onPressCompliment}
            onPressMatchMakerInfo={onPressMatchMakerInfo}
            onPressMatchRec={onPressMatchRec}
            onPressPopularTag={onPressPopularTag}
            onReportPress={onReportPress}
          />
        </ScrollView>
        <View style={styles.scrollIndicatorWrapper}>
          <ScrollIndicator scrollPercentProgress={scrollPercent} />
        </View>
        <Show when={!isPokeProfile}>
          <Fab
            floatingButtonOpacity={floatingButtonOpacity}
            variant={variant}
            onModalPress={onPressFab}
          />
        </Show>
        <Reanimated.View style={actionModalStyle}>
          <ActionModal
            isPendingMatchRec={variant === 'green' && matchType === 'pending'}
            logAction={logMatchEvent}
            opacity={actionModalOpacity}
            showAICompliment={showAICompliment}
            showClose={isUndoProfile}
            onClose={hideActionModal}
            onClosePress={onClosePress}
            onComplimentPress={() => complimentMatch(showAICompliment)}
            onSchmoozePress={() => schmoozeMatch(true)}
            onSnoozePress={() => snoozeMatch(true)}
            onSupervibePress={() => superVibeMatch(true)}
          />
        </Reanimated.View>
        <BottomSheet ref={matchRecBottomSheetRef}>
          <View style={styles.bottomSheetContent}>
            <FastImage
              style={styles.schmoozedYouBadge}
              source={
                data.matchUserActions.isSuperliked
                  ? require('@images/match-recommendation-screen/supervibe-seal.webp')
                  : require('@images/match-recommendation-screen/schmooze-seal.webp')
              }
            />
            <View style={styles.bottomSheetTextWrapper}>
              <StyledText style={styles.bottomSheetDescription} variant="b1-m">
                {data.otherUserProfile.firstName}{' '}
                {data.matchUserActions.isSuperliked ? 'Supervibed' : `Schmozed`}{' '}
                you. Schmooze them back to connect instantly.
              </StyledText>
            </View>
          </View>
        </BottomSheet>
        <BottomSheet ref={freeComplimentAddedSheetRef}>
          <FreeComplimentSheet />
        </BottomSheet>
        {/* <BottomSheet ref={aiComplimentGuideSheetRef}>
          <AiComplimentNudgeSheet
            name={data?.otherUserProfile?.firstName ?? ''}
            onTapUseAiCompliment={onTapUseAiCompliment}
          />
        </BottomSheet> */}
      </Reanimated.View>
    );
  }
);

const PendingMatchCardWithProvider = forwardRef<PendingMatchRef, Props>(
  (props, ref) => {
    return (
      <ScrollHandlerProvider>
        <PendingMatchCard ref={ref} {...props} />
      </ScrollHandlerProvider>
    );
  }
);

export default PendingMatchCardWithProvider;
