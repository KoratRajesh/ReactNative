import * as Haptics from 'expo-haptics';

import {
  AiComplimentNudgeSheet,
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
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { PurchasableGroupTypes } from '@types';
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
  useUserDetailsQuery,
} from '@hooks';

import { ActionModal } from './components';
import { EventEmitter } from 'events';
import FastImage from '@d11/react-native-fast-image';
import {
  isMatchRecNudgeShown,
  MatchSuggestionScreenNavigationProp,
  setMatchRecNudgeShown,
} from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { PaymentInvoiceModal } from '../../monetization';
import { ScrollHandlerProvider } from '@navigation/flows/PostOnboarding/providers';
import { ScrollHandlerProviderValueContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useMatchRecEligibleNudgeTrigger } from '@navigation/flows/PostOnboarding/utils';
import { useNavigation } from '@react-navigation/native';
import { useAbandonedCartOffers } from '@navigation/flows/PostOnboarding/screens/DropoffOffers/hooks/useAbandonedCartOffers';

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
    },
    ref
  ) => {
    const scrollRef = useRef<ScrollView>(null);
    const matchRecBottomSheetRef = useRef<BottomSheetRef>(null);

    const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
    const [yOffset, setYOffset] = useState(0);

    const [type, setType] = useState<PurchasableGroupTypes | ''>('');
    const [invoiceTitle, setInvoiceTitle] = useState('');

    const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

    const scrollFunctions = useContext(ScrollHandlerProviderValueContext);
    // const { data: offerLimits } = useFetchOfferLimits();
    //TODO:==> update this
    // const { data: dropoffProducts } = useFetchSingleFlowProducts({
    //   flowName: ProductFlow.PurchaseDropOffFlow,
    // });
    // const isIosSubscriptionOffersEnabled = useMemo(() => {
    //   if (Platform.OS === 'android') return true;
    //   return dropoffProducts?.data.isIosSubscriptionOffersEnabled ?? false;
    // }, [dropoffProducts?.data.isIosSubscriptionOffersEnabled]);

    const { data: purchasedItemsDetails } = useFetchAvailableItems();
    //TODO:==> update this
    // const checkForSubscriptionOfferEligibility = useCallback(() => {
    //   const flowDetails =
    //     dropoffProducts?.data?.flowDetails?.[ProductFlow.PurchaseDropOffFlow] ??
    //     [];
    //   return flowDetails.some(
    //     (item) => item?.productDetails?.some((plan) => plan?.isOffer) ?? false
    //   );
    // }, [dropoffProducts?.data?.flowDetails]);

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
        data.otherUserProfile.gender === 'Female' &&
        userDetails?.gender === 'Male' &&
        matchType === 'pending' &&
        (config?.isAiComplimentEnabled ?? false)
      );
    }, [
      config?.isAiComplimentEnabled,
      data.otherUserProfile.gender,
      matchType,
      userDetails?.gender,
    ]);
    const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);
    const onTapUseAiCompliment = () => {
      aiComplimentGuideSheetRef.current?.dismiss();
      complimentMatch(true);
    };

    const commonMixPanelProperties = useMemo(() => {
      const isRecentMatch = recentMatches.some(
        (match) =>
          match.otherUserProfile.userId === data.otherUserProfile.userId
      );
      const profileData = data?.otherUserProfile;
      if (!profileData) return {};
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
      };
    }, [
      recentMatches,
      data.otherUserProfile,
      data?.matchUserActions?.isSuperliked,
      data?.matchUserActions?.compliments?.length,
      variant,
      userDetails?.userId,
      userDetails?.gender,
      profileNudgePrompted,
      matchType,
      forShortcut,
    ]);

    // const onOfferPaymentSuccess = useCallback(
    //   (
    //     type: PurchasableGroupTypes | '',
    //     label: string,
    //     didBuyAnything: boolean
    //   ) => {
    //     if (didBuyAnything) {
    //       setType(type);
    //       setInvoiceTitle(label);
    //     }
    //   },
    //   []
    // );

    const currentUserId = data?.otherUserProfile?.userId ?? 0;
    const { reportDropOff, setUserMeta, isEligible } =
      useAbandonedCartOffers(currentUserId);
    useEffect(() => {
      if (currentUserId) {
        setUserMeta({ userId: currentUserId });
      }
    }, [setUserMeta, currentUserId]);

    const openDropOffOffers = useCallback(() => {
      navigate('DropoffOffers', {
        groupType: 'COMPLIMENT',
        matchId: -1,
        source: 'Supervibe',
        showSurpeise: true,
      });
    }, [navigate]);

    const userDropOff = useCallback(
      (type: PurchasableGroupTypes | '') => {
        console.log('=====>>', type);
        if (type !== '') {
          reportDropOff(type, {
            flow: 'u1_profile_rec',
            action: 'opened_only',
            profileId: currentUserId,
          });
          const eligible = isEligible(type);
          if (eligible) openDropOffOffers();
        }
      },
      [currentUserId, isEligible, openDropOffOffers, reportDropOff]
    );

    const { isNudgeEligible, markNudgeShown, skipProfileForType } =
      useMatchRecEligibleNudgeTrigger();
    const onPaymentSuccess = useCallback(
      (
        type: PurchasableGroupTypes | '',
        label: string,
        didBuyAnything: boolean
      ) => {
        console.log('=====>>>>@@@@');
        if (didBuyAnything) {
          setType(type);
          setInvoiceTitle(label);
        } else {
          userDropOff(type);
          // const isEligible = checkForSubscriptionOfferEligibility();
          // const canShowSupervibeDropOffer =
          //   !isMatchRecNudgeShown &&
          //   isNudgeEligible(
          //     'DROP_OFF_OFFER_SUPERVIBE',
          //     data.otherUserProfile.userId
          //   );
          // if (
          //   canShowSupervibeDropOffer &&
          //   (offerLimits?.availableTriggerLimits?.premiumOffers ?? 0) > 0 &&
          //   !offerLimits?.idsRef.has(data.otherUserProfile.userId) &&
          //   !purchasedItemsDetails?.hasPremium &&
          //   isIosSubscriptionOffersEnabled &&
          //   isEligible
          // ) {
          //   setMatchRecNudgeShown(true);
          //   markNudgeShown(
          //     'DROP_OFF_OFFER_SUPERVIBE',
          //     data.otherUserProfile.userId
          //   );
          //   setTimeout(() => {
          //     // navigate('PremiumDiscount', {
          //     //   groupType: 'SUPERLIKE',
          //     //   fromScreen: OfferVisibleOn.MATCH_REC,
          //     //   matchId: data.otherUserProfile.userId,
          //     //   onSuccess: onOfferPaymentSuccess,
          //     //   source: 'Subscription Offer Bottom Sheet (Supervibe drop off)',
          //     // });
          //   }, 1000);
          // }
        }
      },
      [userDropOff]
    );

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
            onSuccess: onPaymentSuccess,
            source:
              groupType === 'SUPERLIKE'
                ? 'Profilerec Supervibes'
                : 'Profilerec Compliments',
            otherUserId: data.otherUserProfile.userId,
          },
        });
      },
      [data.otherUserProfile.userId, navigate, onPaymentSuccess]
    );

    const logMatchEvent = useCallback(
      (eventName: string, properties?: Record<string, unknown>) => {
        const time_spent =
          startTime > 0
            ? Math.floor(
                Math.max(Date.now() - startTime - backgroundTime, 0) / 1000
              )
            : 0;
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchRecCard,
          eventName: eventName,
          properties: {
            ...commonMixPanelProperties,
            ...(properties ?? {}),
            time_spent,
          },
        });
      },
      [backgroundTime, commonMixPanelProperties, startTime]
    );

    const superVibeMatch = useCallback(
      async (floatingButton: boolean) => {
        if (show2xBlocker && onSupervibePress) {
          onSupervibePress();
          return;
        }
        logMatchEvent('Superlike Button', {
          isFloatingButton: floatingButton,
          has_superlike_balance:
            purchasedItemsDetails?.itemsAvailable?.superlike ?? 0 > 0,
          fromPopularProfileNudge: profileNudgePrompted,
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        if (purchasedItemsDetails?.itemsAvailable?.superlike ?? 0 > 0) {
          onAction('superlike');
        } else {
          navigateToPricing('SUPERLIKE');
        }
      },
      [
        logMatchEvent,
        navigateToPricing,
        onAction,
        onSupervibePress,
        profileNudgePrompted,
        purchasedItemsDetails?.itemsAvailable?.superlike,
        show2xBlocker,
      ]
    );

    const schmoozeMatch = useCallback(
      (floatingButton: boolean) => {
        logMatchEvent('Schmooze Button', {
          isFloatingButton: floatingButton,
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
      [hideActionModal, logMatchEvent, onAction, switchToCustomState]
    );

    const onCloseComplimentScreen = useCallback(() => {
      if (showAICompliment) {
        const showModal =
          !isMatchRecNudgeShown &&
          isNudgeEligible('AI_COMPLIMENT', data.otherUserProfile.userId);
        if (showModal) {
          setMatchRecNudgeShown(true);
          markNudgeShown('AI_COMPLIMENT', data.otherUserProfile.userId);
          aiComplimentGuideSheetRef.current?.present();
        }
      }
    }, [
      isNudgeEligible,
      showAICompliment,
      data.otherUserProfile.userId,
      markNudgeShown,
    ]);

    const complimentMatch = (fromAi: boolean) => {
      if (show2xBlocker) {
        if (onPressCompliment) onPressCompliment();
      } else {
        if (showAICompliment) {
          skipProfileForType('AI_COMPLIMENT', data.otherUserProfile.userId);
        }
        navigate('Compliment', {
          startTime: Math.max(startTime - backgroundTime, 0),
          section: 'PHOTO_DUMP',
          index: 0,
          nudgePrompted: profileNudgePrompted,
          flow: 'normal',
          profileID,
          userProfile: forShortcut ? data : undefined,
          onClose: onCloseComplimentScreen,
          fromAICompliment: fromAi,
        });
      }
    };

    const snoozeMatch = async (floatingButton: boolean) => {
      logMatchEvent('Snooze Button', {
        isFloatingButton: floatingButton,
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

    useEffect(() => {
      if (!!type && !!invoiceTitle) {
        setIsInvoiceModalVisible(true);
      }
    }, [invoiceTitle, type]);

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
            variant={variant}
            onPressCompliment={onPressCompliment}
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
            opacity={actionModalOpacity}
            showAICompliment={showAICompliment}
            onClose={hideActionModal}
            onComplimentPress={() => complimentMatch(showAICompliment)}
            onSchmoozePress={() => schmoozeMatch(true)}
            onSnoozePress={() => snoozeMatch(true)}
            onSupervibePress={() => superVibeMatch(true)}
          />
        </Reanimated.View>
        <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
        <BottomSheet ref={matchRecBottomSheetRef}>
          <View style={styles.bottomSheetContent}>
            <FastImage
              style={styles.schmoozedYouBadge}
              source={
                data.matchUserActions.isSuperliked
                  ? require('@images/match-recommendation-screen/GreenSupervibe.webp')
                  : require('@images/match-recommendation-screen/schmoozeBadge.webp')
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
        <BottomSheet ref={aiComplimentGuideSheetRef}>
          <AiComplimentNudgeSheet
            name={data?.otherUserProfile?.firstName ?? ''}
            onTapUseAiCompliment={onTapUseAiCompliment}
          />
        </BottomSheet>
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
