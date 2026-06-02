import {
  ActivateBoostModal,
  ProfileBoostActivatedInfoModal,
  ProfileBoostActivationScreen,
} from '../../../ProfileBoost';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  AppRatingCard,
  // BehaviorScore,
  BoostProfileInfoCard,
  CancelAutoRenewalCard,
  DayOfferCard,
  FooterCard,
  Header,
  InstagramExploreCard,
  InviteYourCrushCard,
  PremiumOfferCard,
  ProfileInfoCard,
  ReferralBottomSheet,
  SubscriptionBalanceNudges,
} from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
} from '@components';
import { InitData, PurchasableGroupTypes } from '@types';
import {
  MemeOfficerCard,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { Props, SessionLevelInfo } from './types';
import {
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
} from '@navigation/flows/PostOnboarding/interventions';
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { colors, dimensions } from '@foundation';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useBoostProfileMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchReferralCard,
  useFetchSingleFlowProducts,
  useFetchUgcProfile,
  useProfileBoostQuery,
  useUserDetailsQuery,
} from '@hooks';

import { CreateHandleBottomSheet } from './components';
// import { InsightFilter } from '../../../MemePersonalityInsights/components/PiFiltersList/types';
// import { LatestInsightInfoPlCard } from '../../../MemePersonalityInsights/components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { QueryKeyGenerator } from '@utils';
import { ScrollView } from 'react-native-gesture-handler';
import { Timer } from '../../../Monetization/screens/OffersScreen/OffersScreen';
import { createSelector } from 'reselect';
import { deepLinkToSubscriptions } from 'react-native-iap';
import styles from './styles';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Constants
const CARD_WIDTH = Dimensions.get('window').width * 0.8;
const CARDS_MAP = {
  SUBSCRIPTION: 0,
  SUPERLIKE: 1,
  COMPLIMENT: 2,
  TWO_X_MEMES: 0,
};

// Memoized selector for initData
const selectInitData = createSelector([(data: InitData) => data], (data) => ({
  config: data.userAppConfig,
  isUgcEnabled: data.isUgcEnabled,
  isReferralFlowEnabled: data.isReferralFlowEnabled,
  isInviteYourCrushFlowEnabled: data.isInviteYourCrushFlowEnabled,
  isMonetizationEnabled: data.isMonetizationEnabled,
  showRatingCard: data.showRatingCard,
  userAppConfig: data.userAppConfig,
}));

const CancelAutoRenewalModal = lazy(() =>
  import('../../../Monetization/screens/Pricing/components').then((module) => ({
    default: module.CancelAutoRenewalModal,
  }))
);

const UserProfileOverviewScreen = ({ navigation, route }: Props) => {
  const { data: availableItems } = useFetchAvailableItems({
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
  const { openBoostProfile, showBoostPurchaseSuccess, source } =
    route.params ?? {};
  const { data: profileBoostData } = useProfileBoostQuery({});
  const [isBoostActivationModalVisible, setIsBoostActivationModalVisible] =
    useState(false);
  const [isBoostProfileInfoModalVisible, setIsBoostProfileInfoModalVisible] =
    useState(false);
  const [isActivateBoostModalVisible, setIsActivateBoostModalVisible] =
    useState(false);

  const totalBoost = availableItems?.itemsAvailable?.boostProfile ?? 0;
  const total1DayBoost = availableItems?.itemsAvailable?.boostProfile1Day ?? 0;
  const otherActiveRenewable = availableItems?.otherActiveRenewableSubscription;
  const queryClient = useQueryClient();
  useEffect(() => {
    if (openBoostProfile) {
      if (profileBoostData && profileBoostData.profileBoostEndTs > Date.now()) {
        setIsBoostProfileInfoModalVisible(true);
      } else {
        if (total1DayBoost > 0) {
          setIsActivateBoostModalVisible(true);
        } else if (totalBoost > 0) {
          setIsActivateBoostModalVisible(true);
        } else {
          navigation.navigate('Monetization', {
            screen: 'Pricing',
            params: {
              groupType: 'BOOST_PROFILE',
              isSwipeable: true,
              source: route?.params?.source || 'Profile Landing Page',
            },
          });
        }
      }
    }
  }, [
    totalBoost,
    navigation,
    openBoostProfile,
    profileBoostData,
    total1DayBoost,
    route?.params?.source,
  ]);

  const handleSheetRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const ratingReviewRef = useRef<BottomSheetRef>(null);
  const textReviewRef = useRef<BottomSheetRef>(null);
  const paymentCardsRef = useRef<ScrollView>(null);

  const [reason, setReason] = useState('');
  const [isDiscountOfferVisible, setIsDiscountOfferVisible] = useState(false);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[15]),
  };

  const [isCancelAutoRenewalVisible, setIsCancelAutoRenewalVisible] =
    useState(false);
  // Data fetching with optimized options

  const { data: user } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: initData } = useFetchInitData({
    select: selectInitData, // Memoized selector
    staleTime: 5 * 60 * 1000,
  });

  //OFFER PROFILE_LANDING_CONFIG
  const { data: purchaseFlow, refetch: refetchProducts } =
    useFetchSingleFlowProducts({
      flowName: ProductFlow.SubscriptionTiersFlow,
    });
  const premiumOfferBubbleMeta = useMemo(
    () => purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta,
    [purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );
  const boost1DayOfferBubbleMeta = useMemo(
    () => purchaseFlow?.data?.profileLandingConfig?.boost1DayOfferBubbleMeta,
    [purchaseFlow?.data?.profileLandingConfig?.boost1DayOfferBubbleMeta]
  );

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return purchaseFlow?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [purchaseFlow?.data.isIosSubscriptionOffersEnabled]);

  const isOfferActive = useMemo(
    () =>
      premiumOfferBubbleMeta?.show ?? false
        ? availableItems?.hasPremium === false
        : false,
    [availableItems?.hasPremium, premiumOfferBubbleMeta?.show]
  );
  const offerdiscountPercentage = useMemo(
    () => premiumOfferBubbleMeta?.discountPercentage,
    [premiumOfferBubbleMeta?.discountPercentage]
  );

  const offerDisplayText = useMemo(
    () => premiumOfferBubbleMeta?.displayText,
    [premiumOfferBubbleMeta?.displayText]
  );

  const offerBgUrl = useMemo(
    () => premiumOfferBubbleMeta?.bgUrl,
    [premiumOfferBubbleMeta?.bgUrl]
  );
  const offerType = useMemo(
    () =>
      isOfferActive
        ? premiumOfferBubbleMeta?.offerType ?? ''
        : boost1DayOfferBubbleMeta?.show ?? false
        ? '1 Day Boost Offer'
        : 'none',
    [
      boost1DayOfferBubbleMeta?.show,
      isOfferActive,
      premiumOfferBubbleMeta?.offerType,
    ]
  );

  const navigateToCreateHandle = useCallback(() => {
    handleSheetRef.current?.present();
  }, []);

  const navigateToMemeProfile = useCallback(() => {
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  }, [navigation]);

  const navigateToUgc = useCallback(() => {
    if (!user) return;
    if (user.type === 'UGC_FEATURED_CREATOR') {
      if (user.handleName) {
        if (initData?.config?.ugcTncAccepted) {
          navigateToMemeProfile();
        } else {
          navigation.navigate('UGC', {
            screen: 'FcTnC',
            params: { showGuidelines: true },
          });
        }
      } else {
        navigateToCreateHandle();
      }
    } else if (user.type === 'UGC_NORMAL_CREATOR') {
      if (initData?.config?.ugcTncAccepted) {
        navigateToMemeProfile();
      } else {
        navigation.navigate('UGC', { screen: 'TnC' });
      }
    }
  }, [
    user,
    initData?.config?.ugcTncAccepted,
    navigateToMemeProfile,
    navigateToCreateHandle,
    navigation,
  ]);

  const onSuccess = useCallback(() => {
    if (initData?.config?.ugcTncAccepted) {
      navigateToMemeProfile();
    } else {
      navigation.navigate('UGC', {
        screen: 'FcTnC',
        params: { showGuidelines: true },
      });
    }
  }, [initData?.config?.ugcTncAccepted, navigateToMemeProfile, navigation]);

  //boost payment success
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();
  const onPaymentSuccess = useCallback(
    (
      groupType: PurchasableGroupTypes | '',
      label: string,
      didBuySomething: boolean
    ) => {
      if (didBuySomething) {
        if (groupType === 'CMB__SCP_BSP') {
          setTimeout(() => {
            navigation.replace('Home', {
              screen: 'Shortcut',
              params: {
                paymentSuccessGroupType: 'CMB__SCP_BSP',
              },
            });
          }, 100);
        } else if (groupType === 'BOOST_PROFILE') {
          if (!isProfileBoostActive) {
            setIsActivateBoostModalVisible(true);
          }
        } else if (groupType === 'U1_AI_SEARCH_REVEAL') {
          setTimeout(() => {
            navigation.navigate('AISchmoozedYouSearch', {
              source: 'GLOBAL',
              sourceForEvent: 'CTA',
            });
          }, 1000);
        }
      }
    },
    [isProfileBoostActive, navigation]
  );

  useEffect(() => {
    if (showBoostPurchaseSuccess) {
      if (!isProfileBoostActive) {
        setIsActivateBoostModalVisible(true);
      }
    }
  }, [isProfileBoostActive, showBoostPurchaseSuccess]);

  const navigateToOffers = useCallback(() => {
    if (premiumOfferBubbleMeta?.offerFlowName) {
      navigation.navigate('Monetization', {
        screen: 'PremiumOffers',
        params: {
          flowName: premiumOfferBubbleMeta.offerFlowName,
          isTimerOnTop: false,
          source: `Profile Landing Page`,
        },
      });
    } else {
      navigation.navigate('Monetization', {
        screen: 'PremiumTiers',
        params: {
          source: 'Profile Landing Page',
          groupType: 'SUBSCRIPTION_PLUS',
        },
      });
    }
  }, [navigation, premiumOfferBubbleMeta?.offerFlowName]);

  const dismissDiscountOffer = useCallback(() => {
    setIsDiscountOfferVisible(false);
    primitiveStorage.set(MetaInfoStorageKeys.OfferDismissTs, Date.now());
  }, []);

  const onPressPremiumOffers = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        source: 'Premium Offer PIP',
        offer_type: offerType,
      },
    });
    navigateToOffers();
    dismissDiscountOffer();
  }, [offerType, dismissDiscountOffer, navigateToOffers]);

  const onDismissRatingReview = useCallback(() => {
    ratingReviewRef.current?.dismiss();
  }, []);

  const onSelectOtherReasonRatingModal = useCallback((reason: string) => {
    setReason(reason);
    textReviewRef.current?.present();
  }, []);

  const onPressBack = useCallback((shouldDismiss: boolean) => {
    setTimeout(
      () => {
        textReviewRef.current?.dismiss();
      },
      shouldDismiss ? 100 : 0
    );
    if (shouldDismiss) {
      setTimeout(() => {
        ratingReviewRef.current?.dismiss();
      }, 1000);
    }
  }, []);

  const onPressRate = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'App Review Button',
    });
    ratingReviewRef.current?.present();
  }, []);

  // const navigateToPersonalityInsights = useCallback(
  //   (section?: InsightFilter) => {
  //     navigation.navigate('MemePersonalityInsights', {
  //       screen: 'PersonalityInsightsHome',
  //       params: {
  //         section,
  //       },
  //     });
  //   },
  //   [navigation]
  // );

  // Scroll to initial card
  useEffect(() => {
    if (route.params?.initialCard) {
      paymentCardsRef.current?.scrollTo({
        x: CARD_WIDTH * CARDS_MAP[route.params.initialCard] - 12.5,
        animated: false,
      });
    }
  }, [route.params?.initialCard]);

  //offer logic
  useEffect(() => {
    if (isOfferActive) {
      const offerDismissTs = primitiveStorage.getNumber(
        MetaInfoStorageKeys.OfferDismissTs
      );
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      if (!offerDismissTs || now - offerDismissTs > twentyFourHours) {
        setIsDiscountOfferVisible(true);
      }
    }
  }, [isOfferActive]);

  // const showAiMode = true;
  // const navigateToBehaviorScore = useCallback(() => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.MyProfileScreen,
  //     eventName: 'Behaviour score',
  //   });
  //   navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  // }, [navigation]);

  // const [bsCardY, setBsCardY] = useState<number>(0);
  // const [highlightMoreSection, setHighlightMoreSection] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  // const onScrollBsSection = () => {
  //   scrollRef.current?.scrollTo({ y: bsCardY - 8, animated: true });
  //   setTimeout(() => setHighlightMoreSection(true), 500);
  //   setTimeout(() => setHighlightMoreSection(false), 2500);
  // };
  const onDismissCancelAutoRenewal = () => {
    setIsCancelAutoRenewalVisible(false);
  };
  const onPressCancelAutoRenewal = useCallback(() => {
    deepLinkToSubscriptions({ skuAndroid: otherActiveRenewable?.skuId });
    setIsCancelAutoRenewalVisible(false);
  }, [otherActiveRenewable?.skuId]);

  const { data: referralCardData } = useFetchReferralCard();

  const cardList = useMemo(() => {
    const list = [] as React.JSX.Element[];

    // const personalityInsightsCard = (
    //   <View key="personality-insights-card" style={styles.viewSpacing}>
    //     <LatestInsightInfoPlCard
    //       onTapAddToProfile={() => navigateToPersonalityInsights('That’s me')}
    //       onTapOpenInsightHome={() => navigateToPersonalityInsights()}
    //       onTapViewPersonality={() =>
    //         navigateToPersonalityInsights('To review')
    //       }
    //     />
    //   </View>
    // );

    // const yourProfileRating = (
    //   <View
    //     key="your-profile-rating"
    //     style={styles.viewSpacing}
    //     onLayout={(e) => setBsCardY(e.nativeEvent.layout.y)}
    //   >
    //     <BehaviorScore
    //       highlightedBorder={highlightMoreSection}
    //       onPress={navigateToBehaviorScore}
    //     />
    //   </View>
    // );

    const referralCard = (
      <View key="referral-card" style={styles.viewSpacing}>
        <ReferralCard
          forProfileLanding
          onPressInvite={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MyProfileScreen,
              eventName: 'Invite friends',
              properties: {
                invited_count:
                  referralCardData?.progressBarDetails?.invitedCount ?? 0,
                max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
                referral_ab_exp_variant: referralCardData?.userVariant ?? '',
                referral_reward_eligible: referralCardData?.isEligible ?? false,
              },
            });
            referralSheetRef.current?.present();
          }}
        />
      </View>
    );

    const ugcCard = (
      <Show key="ugc-card" when={!!initData?.isUgcEnabled}>
        <MemeOfficerCard
          flow="user_profile"
          navigateToCreateHandle={navigateToCreateHandle}
          navigateToMemeProfile={navigateToUgc}
          navigateToAddMemes={(images) => {
            navigation.navigate('UGC', {
              screen: 'MemeTagging',
              params: { images },
            });
          }}
        />
      </Show>
    );

    const inviteCrushCard = (
      <View key="invite-crush-card" style={styles.viewSpacing}>
        <InviteYourCrushCard />
      </View>
    );

    const cancelAutoRenewalCard = (
      <View key="cancel-auto-renewal-card" style={styles.viewSpacing}>
        <CancelAutoRenewalCard
          endDate={otherActiveRenewable?.subscriptionEndDate}
          groupType={otherActiveRenewable?.groupType}
          subscriptionName={otherActiveRenewable?.subscriptionName}
          validityType={otherActiveRenewable?.validityType}
          onPressCancelAutoRenewal={onPressCancelAutoRenewal}
        />
      </View>
    );

    if (otherActiveRenewable && otherActiveRenewable?.autoRenewEnabled) {
      list.push(cancelAutoRenewalCard);
    }
    // list.push(personalityInsightsCard);
    // list.push(yourProfileRating);
    list.push(referralCard);
    list.push(<InstagramExploreCard key="instagram-explore-card" />);
    if (user?.state === 'NO_UGC_MEME_UPLOADED') {
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(inviteCrushCard);
      }
      list.push(ugcCard);
    } else {
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(inviteCrushCard);
      }
      list.push(ugcCard);
    }
    if (initData?.showRatingCard) {
      list.push(
        <AppRatingCard key="app-rating-card" onPressRate={onPressRate} />
      );
    }

    return list;
  }, [
    onPressCancelAutoRenewal,
    otherActiveRenewable,
    // highlightMoreSection,
    // navigateToBehaviorScore,
    initData?.isUgcEnabled,
    initData?.showRatingCard,
    initData?.isInviteYourCrushFlowEnabled,
    navigateToCreateHandle,
    navigateToUgc,
    user?.state,
    // navigateToPersonalityInsights,
    referralCardData?.progressBarDetails?.invitedCount,
    referralCardData?.progressBarDetails?.maxCount,
    referralCardData?.userVariant,
    referralCardData?.isEligible,
    navigation,
    onPressRate,
  ]);

  const { mutate: boostProfile } = useBoostProfileMutation({});

  const profileBoostActivatedSource = useRef('');
  const onClickBoostProfile = () => {
    if (profileBoostData && profileBoostData.profileBoostEndTs > Date.now()) {
      setIsBoostProfileInfoModalVisible(true);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Boost Profile',
        properties: {
          isActive: true,
          validityType: 'hour',
          validityCount: total1DayBoost > 0 ? '24' : '6',
        },
      });
    } else {
      profileBoostActivatedSource.current = 'profile_settings';
      setIsBoostActivationModalVisible(true);
      setTimeout(() => {
        boostProfile({});
      }, 700);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Boost Profile',
        properties: {
          isActive: false,
          validityType: 'hour',
          validityCount: total1DayBoost > 0 ? '24' : '6',
        },
      });
    }
  };
  const scrollY = useRef(new Animated.Value(0)).current;
  const [profileInfoHeight, setProfileInfoHeight] = useState<number>(0);
  const opacity = scrollY.interpolate({
    inputRange: [profileInfoHeight - 90, profileInfoHeight - 50],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false }
  );

  // const introShown = !!initData?.userAppConfig?.behaviorScore?.introShown;
  const bookmarkIntroShown =
    !!initData?.userAppConfig?.bookmarkIntro?.introModalShown;
  const bookmarkTooltipShown =
    !!initData?.userAppConfig?.bookmarkIntro?.tooltipShown;
  const initialBookmarkIntroRef = useRef(
    bookmarkIntroShown && !bookmarkTooltipShown
  );

  const hasSeenIntro =
    // introShown &&
    initialBookmarkIntroRef.current ===
      (bookmarkIntroShown && !bookmarkTooltipShown) ||
    initialBookmarkIntroRef.current !==
      (bookmarkIntroShown && !bookmarkTooltipShown);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!hasSeenIntro) {
        e.preventDefault();
      }
    });
    return () => {
      listener();
    };
  }, [hasSeenIntro, navigation]);

  const offerEndTime = useMemo(() => {
    return (
      new Date(
        purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta
          ?.offerExpiresAt ?? 0
      )?.getTime() || 0
    );
  }, [
    purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta
      ?.offerExpiresAt,
  ]);

  const { data: onboardingMode } = useUserDetailsQuery({
    select: (data) => ({
      flowName: data.flowName,
    }),
  });

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const usePromptAi =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedMakeItBetterPrompt) ??
    false;
  const useAiPhotoPicker =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedAiPhotoPicker) ?? false;

  const ai_for_profile_nudge = useMemo(() => {
    const canShowPhotoPicker =
      aiProfileAssistantAvailable && userMedia.length < 6 && !useAiPhotoPicker;
    const shouldShowIntro = !usePromptAi || canShowPhotoPicker;
    if (!shouldShowIntro) return 'none';
    if (canShowPhotoPicker && !usePromptAi) return 'ai_photo_and_prompt';
    if (canShowPhotoPicker) return 'ai_photo';
    return 'ai_prompt';
  }, [
    aiProfileAssistantAvailable,
    useAiPhotoPicker,
    usePromptAi,
    userMedia.length,
  ]);

  const callScreenOpenedEvent = useRef(false);
  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  useEffect(() => {
    if (
      !callScreenOpenedEvent.current &&
      offerType &&
      referralCardData !== undefined
    ) {
      callScreenOpenedEvent.current = true;
      const hasCaption =
        userMedia?.some((item) => !!item.caption?.trim()) ?? false;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Opened',
        properties: {
          onboarding_mode: onboardingMode?.flowName,
          is_premium_member: availableItems?.hasPremium,
          existing_plan_groupType: availableItems?.premiumDetails.groupType,
          nudge_type: offerType,
          is_discount_visible: isOfferActive,
          is_ai_for_profile_purchased: isAiProfileLifetime,
          ai_for_profile_nudge,
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
          remaining_balance: availableItems?.itemsAvailable.aiCallSecond ?? 0,
          balance_unit: 'seconds',
          invited_count:
            referralCardData?.progressBarDetails?.invitedCount ?? 0,
          max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
          referral_ab_exp_variant: referralCardData?.userVariant ?? '',
          referral_reward_eligible: referralCardData.isEligible ?? false,
          caption_added: hasCaption ? 'yes' : 'no',
          photo_added: userMedia.length > 0 ? 'yes' : 'no',
          is_ai_search_bought:
            (availableItems?.itemsAvailable?.u1AiSearchReveal || 0) > 0,
          ai_search_balance:
            availableItems?.itemsAvailable?.u1AiSearchReveal || 0,
          ...(source && { source }),
        },
      });
    }
  }, [
    ai_for_profile_nudge,
    isOfferActive,
    isAiProfileLifetime,
    offerType,
    aiProfileAssistantAvailable,
    availableItems?.itemsAvailable.aiCallSecond,
    availableItems?.itemsAvailable?.u1AiSearchReveal,
    referralCardData?.userVariant,
    referralCardData,
    onboardingMode?.flowName,
    availableItems?.hasPremium,
    availableItems?.premiumDetails.groupType,
    source,
    userMedia,
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  ]);

  const showDiscountOfferCard =
    isOfferActive && isIosSubscriptionOffersEnabled && isDiscountOfferVisible;

  const isCloseByUser =
    queryClient.getQueryData<SessionLevelInfo>(
      QueryKeyGenerator.SessionLevelInfo()
    )?.isCloseDayOffer ?? false;
  const [showDayOfferCard, setShowDayOfferCard] = useState(false);

  const refetchDataCalled = useRef(false);
  const reloadProducts = useCallback(() => {
    if (refetchDataCalled.current) return;
    setTimeout(() => {
      refetchDataCalled.current = true;
      refetchProducts();
    }, 2000);
  }, [refetchProducts]);

  const onSuccessDayOffer = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (didBuyAnything) {
        if (type === 'BOOST_PROFILE_1_DAY') {
          reloadProducts();
          if (!isProfileBoostActive) {
            setIsActivateBoostModalVisible(true);
          }
        }
      }
    },
    [isProfileBoostActive, reloadProducts]
  );

  useEffect(() => {
    if (
      boost1DayOfferBubbleMeta &&
      !showDiscountOfferCard &&
      boost1DayOfferBubbleMeta.show &&
      !isCloseByUser
    ) {
      setShowDayOfferCard(true);
    } else {
      setShowDayOfferCard(false);
    }
  }, [
    boost1DayOfferBubbleMeta,
    isCloseByUser,
    purchaseFlow,
    queryClient,
    showDiscountOfferCard,
    total1DayBoost,
  ]);

  const onDayOfferFinish = useCallback(() => {
    reloadProducts();
  }, [reloadProducts]);

  const onDismissDayOffer = useCallback(() => {
    setShowDayOfferCard(false);
    const existingData = queryClient.getQueryData<SessionLevelInfo>(
      QueryKeyGenerator.SessionLevelInfo()
    );
    queryClient.setQueryData<SessionLevelInfo>(
      QueryKeyGenerator.SessionLevelInfo(),
      {
        matchRecIds: existingData?.matchRecIds ?? [],
        isCloseDayOffer: true,
      }
    );
  }, [queryClient]);

  const shouldShowBoostProfileInfoCard =
    totalBoost > 0 ||
    total1DayBoost > 0 ||
    (profileBoostData && profileBoostData.profileBoostEndTs > Date.now());
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <ScrollView
            ref={scrollRef}
            bounces={false}
            scrollEnabled={hasSeenIntro}
            showsVerticalScrollIndicator={false}
            style={wrapperStyle}
            onScroll={handleScroll}
          >
            <View
              onLayout={(e) =>
                setProfileInfoHeight(e.nativeEvent.layout.height)
              }
            >
              {/* <ProfileInfoCard scrollBsSection={onScrollBsSection} /> */}
              <ProfileInfoCard />
            </View>
            <SubscriptionBalanceNudges
              discount={offerdiscountPercentage}
              isOfferActive={isOfferActive}
              offerType={offerType}
              openCancelAutoRenewal={() => setIsCancelAutoRenewalVisible(true)}
              showChip={isIosSubscriptionOffersEnabled}
              onSuccess={onPaymentSuccess}
            />
            <View style={styles.cardList}>{cardList}</View>
            <FooterCard />
          </ScrollView>
          <Header opacity={opacity} />
          <Show when={!hasSeenIntro}>
            <View style={styles.overlay} />
          </Show>
        </View>
        <BottomSheet ref={handleSheetRef} snapPoints={['36%']}>
          <CreateHandleBottomSheet
            closeBottomSheet={() => handleSheetRef.current?.dismiss()}
            onSuccess={onSuccess}
          />
        </BottomSheet>
        <BottomSheet ref={referralSheetRef} paddingBottom={0}>
          <ReferralBottomSheet source="Profile Landing Page" />
        </BottomSheet>
        <BottomSheet ref={ratingReviewRef}>
          <RatingReviewInterventionContent
            onDismiss={onDismissRatingReview}
            onSelectedOther={onSelectOtherReasonRatingModal}
          />
        </BottomSheet>
        <BottomSheet ref={textReviewRef}>
          <RatingReviewAnswerContent
            reason={reason}
            onPressBack={onPressBack}
          />
        </BottomSheet>
      </ScreenFrame>
      {shouldShowBoostProfileInfoCard ? (
        <BoostProfileInfoCard theme="dark" onClickBoost={onClickBoostProfile} />
      ) : null}
      <Show
        when={showDiscountOfferCard}
        fallback={
          boost1DayOfferBubbleMeta && showDayOfferCard ? (
            <View style={styles.dayOfferWrapper}>
              <DayOfferCard
                bubbleInfo={boost1DayOfferBubbleMeta}
                dismissModal={onDismissDayOffer}
                source="Profile Landing Page"
                onPaymentSuccess={onSuccessDayOffer}
                onTimeEnd={onDayOfferFinish}
              />
            </View>
          ) : null
        }
      >
        <Pressable
          style={[
            styles.offerWrapper,
            shouldShowBoostProfileInfoCard && { bottom: 100 },
          ]}
          onPress={onPressPremiumOffers}
        >
          <PremiumOfferCard
            bgUrl={offerBgUrl}
            discount={offerdiscountPercentage}
            dismissModal={dismissDiscountOffer}
            offerDisplayText={offerDisplayText}
            offerGroupType={premiumOfferBubbleMeta?.offerGroupType}
            subTitle={
              offerEndTime ? (
                <Timer
                  color={colors.background.tidalGreen}
                  prefix="⏳"
                  timeInMs={offerEndTime - Date.now()}
                  onTimeEnd={dismissDiscountOffer}
                />
              ) : null
            }
          />
        </Pressable>
      </Show>
      <Modal
        transparent
        animationType="fade"
        visible={isBoostActivationModalVisible}
      >
        <ProfileBoostActivationScreen
          onAnimationFinish={() => {
            setIsBoostActivationModalVisible(false);
            setTimeout(() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.ProfileBoostActivated,
                eventName: 'Appeared',
                properties: {
                  source: profileBoostActivatedSource.current,
                  validityType: 'hour',
                  validityCount: total1DayBoost > 0 ? '24' : '6',
                },
              });
              setIsBoostProfileInfoModalVisible(true);
            }, 700);
          }}
        />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={isBoostProfileInfoModalVisible}
      >
        <ProfileBoostActivatedInfoModal
          onDismiss={() => setIsBoostProfileInfoModalVisible(false)}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isActivateBoostModalVisible}
      >
        <ActivateBoostModal
          source={
            showBoostPurchaseSuccess
              ? 'Boost Upsell Nudge'
              : 'Profile Landing Page'
          }
          onDismiss={() => setIsActivateBoostModalVisible(false)}
          onBoostProfile={() => {
            profileBoostActivatedSource.current = 'activate_boost_popup';
            setIsBoostActivationModalVisible(true);
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isCancelAutoRenewalVisible}
      >
        <Suspense fallback={<View />}>
          <CancelAutoRenewalModal
            endDate={otherActiveRenewable?.subscriptionEndDate}
            groupType={otherActiveRenewable?.groupType}
            subscriptionName={otherActiveRenewable?.subscriptionName}
            validityType={otherActiveRenewable?.validityType}
            onClose={onDismissCancelAutoRenewal}
            onPressCancelAutoRenewal={onPressCancelAutoRenewal}
          />
        </Suspense>
      </Modal>
    </BottomSheetProvider>
  );
};

export default React.memo(UserProfileOverviewScreen);
