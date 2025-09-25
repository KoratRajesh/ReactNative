import * as Haptics from 'expo-haptics';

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
  BoostProfileInfoCard,
  DiscountOfferCard,
  FooterCard,
  Header,
  InstagramExploreCard,
  InviteYourCrushCard,
  MonetizationCard,
  ProfileInfoCard,
  PurchaseCard,
  SubscriptionBalanceNudges,
} from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { InitData, PurchasableGroupTypes } from '@types';
import {
  InviteConnectionsBottomSheet,
  MemeOfficerCard,
  PaymentInvoiceModal,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import type { PremiumItem, Props } from './types';
import {
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
} from '@navigation/flows/PostOnboarding/interventions';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { colors, dimensions } from '@foundation';
import {
  useBoostProfileMutation,
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
  useFetchUgcProfile,
  usePaginatedShortcutMatchQuery,
  useProfileBoostQuery,
  useToPokeProfiles,
} from '@hooks';

import { CreateHandleBottomSheet } from './components';
import { InsightFilter } from '../../../MemePersonalityInsights/components/PiFiltersList/types';
import { LatestInsightInfoPlCard } from '../../../MemePersonalityInsights/components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { ScrollView } from 'react-native-gesture-handler';
import { Timer } from '../../../Monetization/screens/OffersScreen/OffersScreen';
import { createSelector } from 'reselect';
import styles from './styles';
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

const UserProfileOverviewScreen = ({ navigation, route }: Props) => {
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const { data: availableItems } = useFetchAvailableItems({
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
  const { openBoostProfile } = route.params;
  const { data: profileBoostData } = useProfileBoostQuery({});
  const [isBoostActivationModalVisible, setIsBoostActivationModalVisible] =
    useState(false);
  const [isBoostProfileInfoModalVisible, setIsBoostProfileInfoModalVisible] =
    useState(false);
  const [isActivateBoostModalVisible, setIsActivateBoostModalVisible] =
    useState(false);

  useEffect(() => {
    if (openBoostProfile) {
      if (profileBoostData && profileBoostData.profileBoostEndTs > Date.now()) {
        setIsBoostProfileInfoModalVisible(true);
      } else {
        if (availableItems?.itemsAvailable.boostProfile ?? 0 > 0) {
          setIsActivateBoostModalVisible(true);
        } else {
          navigation.navigate('Monetization', {
            screen: 'Pricing',
            params: {
              groupType: 'BOOST_PROFILE',
              isSwipeable: true,
            },
          });
        }
      }
    }
  }, [
    availableItems?.itemsAvailable.boostProfile,
    navigation,
    openBoostProfile,
    profileBoostData,
  ]);

  const PREMIUM_MAP: PremiumItem[] = useMemo(() => {
    if (pokeProfiles?.length) {
      return [
        {
          icon: require('@images/profile-boost/profile-boost-icon.webp'),
          key: 'BOOST_PROFILE',
          title: 'Boost',
        },
        {
          icon: require('@images/poke/PokeWithBg.webp'),
          key: 'POKE',
          title: 'Poke',
        },
        {
          icon: require('@images/user-profile/ThunderCircle.webp'),
          key: 'COMPLIMENT',
          title: 'Compliments',
        },
        {
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
          key: 'SUPERLIKE',
        },
        {
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
          key: 'SUBSCRIPTION',
          discountAvailable: true,
        },
        {
          icon: require('@images/match-recommendation-screen/two-x-profile.webp'),
          key: 'TWO_X_MEMES',
          title: '2x profiles',
        },
      ];
    } else {
      return [
        {
          icon: require('@images/profile-boost/profile-boost-icon.webp'),
          key: 'BOOST_PROFILE',
          title: 'Boost',
        },
        {
          icon: require('@images/user-profile/ThunderCircle.webp'),
          key: 'COMPLIMENT',
          title: 'Compliments',
        },
        {
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
          key: 'SUPERLIKE',
        },
        {
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
          key: 'SUBSCRIPTION',
          discountAvailable: true,
        },
        {
          icon: require('@images/match-recommendation-screen/two-x-profile.webp'),
          key: 'TWO_X_MEMES',
          title: '2x profiles',
        },
      ];
    }
  }, [pokeProfiles?.length]);
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const ratingReviewRef = useRef<BottomSheetRef>(null);
  const textReviewRef = useRef<BottomSheetRef>(null);
  const paymentCardsRef = useRef<ScrollView>(null);

  const [reason, setReason] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isDiscountOfferVisible, setIsDiscountOfferVisible] = useState(false);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[15]),
  };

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
  const { data: purchaseFlow } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });
  const premiumOfferBubbleMeta = useMemo(
    () => purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta,
    [purchaseFlow?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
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
  const offerType = useMemo(
    () => (isOfferActive ? premiumOfferBubbleMeta?.offerType ?? '' : 'none'),
    [isOfferActive, premiumOfferBubbleMeta?.offerType]
  );

  // Memoized purchasedAnyItems
  const purchasedAnyItems = useMemo(() => {
    return (
      availableItems?.hasPremium ||
      (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
      (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
      (availableItems?.itemsAvailable.readReceipt ?? 0) > 0 ||
      (availableItems?.itemsAvailable.shortcutProfile ?? 0) > 0 ||
      (availableItems?.itemsAvailable.rematch ?? 0) > 0 ||
      (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0 ||
      (availableItems?.itemsAvailable.poke ?? 0) > 0 ||
      (availableItems?.itemsAvailable.boostProfile ?? 0) > 0
    );
  }, [
    availableItems?.hasPremium,
    availableItems?.itemsAvailable.compliment,
    availableItems?.itemsAvailable.superlike,
    availableItems?.itemsAvailable.readReceipt,
    availableItems?.itemsAvailable.shortcutProfile,
    availableItems?.itemsAvailable.rematch,
    availableItems?.itemsAvailable.poke,
    availableItems?.itemsAvailable.twoXMemes,
    availableItems?.itemsAvailable.boostProfile,
  ]);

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

  const onPaymentSuccess = useCallback(
    (
      groupType: PurchasableGroupTypes | '',
      label: string,
      didBuySomething: boolean
    ) => {
      if (didBuySomething) {
        setType(groupType);
        setInvoiceTitle(label);
        setIsInvoiceModalVisible(true);
      }
    },
    []
  );

  const navigateToPricing = useCallback(
    (groupType: PurchasableGroupTypes | 'ALL', type?: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName:
          groupType === 'SHORTCUT_PROFILE'
            ? 'Shortcut'
            : groupType.toLowerCase(),
        properties: { clicked_on: 'Card', groupType },
      });
      if (!initData?.isMonetizationEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType,
          isSwipeable: true,
          onSuccess: onPaymentSuccess,
          source: 'Profile Landing Page',
        },
      });
      type &&
        AnalyticsManager.logEvent({
          eventType: EventEnum.MyProfileScreen,
          eventName: 'Schmooze Premium',
          properties: {
            'clicked on': type,
            offer_type: offerType,
          },
        });
    },
    [initData?.isMonetizationEnabled, navigation, onPaymentSuccess, offerType]
  );

  const navigateToOffers = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SUBSCRIPTION',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
        source: 'Profile Landing Page Offer',
      },
    });
  }, [navigation, onPaymentSuccess]);

  const dismissDiscountOffer = useCallback(() => {
    setIsDiscountOfferVisible(false);
    primitiveStorage.set(MetaInfoStorageKeys.OfferDismissTs, Date.now());
  }, []);

  const onPressOffers = useCallback(() => {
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
  }, [offerType, navigateToOffers, dismissDiscountOffer]);

  const onPressPremiumCard = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        'clicked on': 'chip',
        offer_type: offerType,
      },
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: { clicked_on: 'Card' },
    });
    if (!initData?.isMonetizationEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    if (availableItems?.hasPremium) {
      navigation.navigate('UserPurchaseDetails');
    } else {
      navigateToPricing('SUBSCRIPTION');
    }
  }, [
    offerType,
    initData?.isMonetizationEnabled,
    availableItems?.hasPremium,
    navigation,
    navigateToPricing,
  ]);

  const onDismissRatingReview = useCallback(() => {
    ratingReviewRef.current?.dismiss();
  }, []);

  const onSelectOtherReasonRatingModal = useCallback((reason: string) => {
    setReason(reason);
    textReviewRef.current?.present();
  }, []);

  const onPressBack = useCallback((shouldDismiss: boolean) => {
    if (shouldDismiss) {
      ratingReviewRef.current?.dismiss();
    }
    setTimeout(
      () => {
        textReviewRef.current?.dismiss();
      },
      shouldDismiss ? 500 : 0
    );
  }, []);

  const onPressRate = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'App Review Button',
    });
    ratingReviewRef.current?.present();
  }, []);

  const navigateToPersonalityInsights = useCallback(
    (section?: InsightFilter) => {
      navigation.navigate('MemePersonalityInsights', {
        screen: 'PersonalityInsightsHome',
        params: {
          section,
        },
      });
    },
    [navigation]
  );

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

  const cardList = useMemo(() => {
    const list = [] as React.JSX.Element[];

    const personalityInsightsCard = (
      <View style={styles.viewSpacing}>
        <LatestInsightInfoPlCard
          onTapAddToProfile={() => navigateToPersonalityInsights('That’s me')}
          onTapOpenInsightHome={() => navigateToPersonalityInsights()}
          onTapViewPersonality={() =>
            navigateToPersonalityInsights('To review')
          }
        />
      </View>
    );

    const referralCard = (
      <View style={styles.viewSpacing}>
        <ReferralCard
          forProfileLanding
          onPressInvite={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MyProfileScreen,
              eventName: 'Invite friends',
            });
            referralSheetRef.current?.present();
          }}
        />
      </View>
    );

    const ugcCard = (
      <Show when={!!initData?.isUgcEnabled}>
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
      <View style={styles.viewSpacing}>
        <InviteYourCrushCard />
      </View>
    );

    const spacingView = <View style={styles.spacingView} />;
    list.push(spacingView);
    list.push(personalityInsightsCard);

    list.push(spacingView);
    list.push(<InstagramExploreCard />);
    if (user?.state === 'NO_UGC_MEME_UPLOADED') {
      list.push(spacingView);
      list.push(referralCard);
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(spacingView);
        list.push(inviteCrushCard);
      }
      list.push(spacingView);
      list.push(ugcCard);
    } else {
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(spacingView);
        list.push(inviteCrushCard);
      }
      list.push(spacingView);
      list.push(ugcCard);
      list.push(spacingView);
      list.push(referralCard);
    }

    if (initData?.showRatingCard) {
      list.push(spacingView);
      list.push(<AppRatingCard onPressRate={onPressRate} />);
    }

    return list;
  }, [
    initData?.isInviteYourCrushFlowEnabled,
    initData?.isUgcEnabled,
    initData?.showRatingCard,
    navigateToPersonalityInsights,
    navigateToUgc,
    navigation,
    user,
    navigateToCreateHandle,
    onPressRate,
  ]);

  const { mutate: boostProfile } = useBoostProfileMutation({});

  const onClickBoostProfile = () => {
    if (profileBoostData && profileBoostData.profileBoostEndTs > Date.now()) {
      setIsBoostProfileInfoModalVisible(true);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Boost Profile',
        properties: {
          isActive: true,
        },
      });
    } else {
      setIsBoostActivationModalVisible(true);
      setTimeout(() => {
        boostProfile({});
      }, 700);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Boost Profile',
        properties: {
          isActive: false,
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

  const introShown = !!initData?.userAppConfig?.behaviorScore?.introShown;
  const bookmarkIntroShown =
    !!initData?.userAppConfig?.bookmarkIntro?.introModalShown;
  const bookmarkTooltipShown =
    !!initData?.userAppConfig?.bookmarkIntro?.tooltipShown;
  const initialBookmarkIntroRef = useRef(
    bookmarkIntroShown && !bookmarkTooltipShown
  );

  const hasSeenIntro =
    (introShown &&
      initialBookmarkIntroRef.current ===
        (bookmarkIntroShown && !bookmarkTooltipShown)) ||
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

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const isShortcutAvailable = useMemo(
    () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
    [profilesList?.pages]
  );

  useEffect(() => {
    const shortcutIndex = PREMIUM_MAP.findIndex(
      (item) => item.key === 'SHORTCUT_PROFILE'
    );
    if (isShortcutAvailable && shortcutIndex === -1) {
      PREMIUM_MAP.unshift({
        title: 'Shortcut',
        icon: require('@images/shortcut/purchase-shortcut.webp'),
        key: 'SHORTCUT_PROFILE',
      });
    } else if (!isShortcutAvailable && shortcutIndex !== -1) {
      PREMIUM_MAP.splice(shortcutIndex, 1);
    }
  }, [PREMIUM_MAP, isShortcutAvailable]);

  const callScreenOpenedEvent = useRef(false);
  useEffect(() => {
    if (!callScreenOpenedEvent.current && offerType) {
      callScreenOpenedEvent.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Opened',
        properties: {
          nudge_type: offerType,
        },
      });
    }
  }, [offerType]);

  const showDiscountOfferCard =
    isOfferActive && isIosSubscriptionOffersEnabled && isDiscountOfferVisible;
  const premiumPuchased = useMemo(() => {
    return availableItems?.hasPremium;
  }, [availableItems?.hasPremium]);
  const pokeCount = useMemo(() => {
    return availableItems?.itemsAvailable?.poke;
  }, [availableItems?.itemsAvailable?.poke]);
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <ScrollView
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
              <ProfileInfoCard />
            </View>
            <SubscriptionBalanceNudges />
            <Show
              when={purchasedAnyItems}
              fallback={
                <>
                  <StyledText style={styles.priceCardTitle} variant="h4">
                    Get the best out of schmooze
                  </StyledText>
                  <ScrollView
                    ref={paymentCardsRef}
                    horizontal
                    contentContainerStyle={styles.monetizationWrapper}
                    showsHorizontalScrollIndicator={false}
                  >
                    {PREMIUM_MAP.map((item) => (
                      <MonetizationCard
                        key={item.key}
                        discount={offerdiscountPercentage}
                        icon={item.icon}
                        showChip={isIosSubscriptionOffersEnabled}
                        title={item.title}
                        discountAvailable={
                          item.discountAvailable ? isOfferActive : false
                        }
                        onPress={() =>
                          navigateToPricing(
                            item.key,
                            item.discountAvailable ? 'card' : undefined
                          )
                        }
                      />
                    ))}
                  </ScrollView>
                </>
              }
            >
              <View style={styles.purchaseCardWrap}>
                <StyledText style={styles.yoursubscriptionTitle} variant="h4">
                  Your subscription
                </StyledText>
                <ScrollView
                  horizontal
                  nestedScrollEnabled
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingHorizontal: dimensions[5],
                    minWidth: '100%',
                  }}
                >
                  {!!premiumPuchased && (
                    <View style={{ marginRight: dimensions[2] }}>
                      <MonetizationCard
                        key={'POKE'}
                        discount={offerdiscountPercentage}
                        discountAvailable={isOfferActive}
                        icon={require('@images/poke/poke-circle.webp')}
                        showChip={isIosSubscriptionOffersEnabled}
                        title={
                          pokeCount > 0 ? `${pokeCount} Pokes left` : 'Poke'
                        }
                        onPress={() => navigateToPricing('POKE', undefined)}
                      />
                    </View>
                  )}

                  <PurchaseCard
                    navigateToSubscriptionDetails={onPressPremiumCard}
                    onSuccess={onPaymentSuccess}
                  />
                </ScrollView>
              </View>
            </Show>
            {cardList}
            <FooterCard />
          </ScrollView>
          <Show when={showDiscountOfferCard}>
            <Pressable style={styles.offerWrapper} onPress={onPressOffers}>
              <DiscountOfferCard
                discount={offerdiscountPercentage}
                dismissModal={dismissDiscountOffer}
                subTitle={
                  offerEndTime ? (
                    <Timer
                      color={colors.background.tidalGreen}
                      prefix="Ends in "
                      timeInMs={offerEndTime - Date.now()}
                      onTimeEnd={dismissDiscountOffer}
                    />
                  ) : null
                }
              />
            </Pressable>
          </Show>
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
        {/* <BottomSheet ref={referralSheetRef} paddingBottom={0}>
          <ReferralBottomSheet />
        </BottomSheet> */}
        <InviteConnectionsBottomSheet
          ref={referralSheetRef}
          showRewardCard
          onClose={() => referralSheetRef.current?.dismiss()}
        />

        <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => {
              setIsInvoiceModalVisible(false);
              if (type === 'BOOST_PROFILE') {
                setIsActivateBoostModalVisible(true);
              }
            }}
          />
        </Modal>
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
      {(availableItems?.itemsAvailable?.boostProfile ?? 0) > 0 ||
      (profileBoostData && profileBoostData.profileBoostEndTs > Date.now()) ? (
        <BoostProfileInfoCard onClickBoost={onClickBoostProfile} />
      ) : null}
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
        transparent
        animationType="fade"
        visible={isActivateBoostModalVisible}
      >
        <ActivateBoostModal
          onDismiss={() => setIsActivateBoostModalVisible(false)}
          onBoostProfile={() => {
            setIsBoostActivationModalVisible(true);
          }}
        />
      </Modal>
    </BottomSheetProvider>
  );
};

export default React.memo(UserProfileOverviewScreen);
