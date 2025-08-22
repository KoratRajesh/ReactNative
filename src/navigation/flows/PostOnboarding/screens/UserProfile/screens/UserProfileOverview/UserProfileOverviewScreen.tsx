import * as Haptics from 'expo-haptics';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchUgcProfile,
  usePaginatedShortcutMatchQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  InviteConnectionsBottomSheet,
  MemeOfficerCard,
  PaymentInvoiceModal,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import {
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
} from '@navigation/flows/PostOnboarding/interventions';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { InitData, PurchasableGroupTypes } from '@types';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  FooterCard,
  Header,
  InstagramExploreCard,
  InviteYourCrushCard,
  MonetizationCard,
  ProfileInfoCard,
  PurchaseCard,
  ValentineOfferCard,
} from './components';
import type { PremiumMap, Props } from './types';

import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createSelector } from 'reselect';
import { LatestInsightInfoPlCard } from '../../../MemePersonalityInsights/components';
import { InsightFilter } from '../../../MemePersonalityInsights/components/PiFiltersList/types';
import { Timer } from '../../../Monetization/screens/Offersnew';
import { CreateHandleBottomSheet } from './components';
import styles from './styles';

// Constants
const CARD_WIDTH = Dimensions.get('window').width * 0.8;
const CARDS_MAP = {
  SUBSCRIPTION: 0,
  SUPERLIKE: 1,
  COMPLIMENT: 2,
  TWO_X_MEMES: 0,
};
const PREMIUM_MAP: PremiumMap = [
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

// Memoized selector for initData
const selectInitData = createSelector([(data: InitData) => data], (data) => ({
  config: data.userAppConfig,
  isUgcEnabled: data.isUgcEnabled,
  isReferralFlowEnabled: data.isReferralFlowEnabled,
  isInviteYourCrushFlowEnabled: data.isInviteYourCrushFlowEnabled,
  isMonetizationEnabled: data.isMonetizationEnabled,
  showRatingCard: data.showRatingCard,
  userAppConfig: data.userAppConfig,
  isWomensDayCampaignActive: data.isWomensDayCampaignActive,
  purchaseScreenOffersMap: data.purchaseScreenOffersMap,
}));

const UserProfileOverviewScreen = ({ navigation, route }: Props) => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const ratingReviewRef = useRef<BottomSheetRef>(null);
  const textReviewRef = useRef<BottomSheetRef>(null);
  const paymentCardsRef = useRef<ScrollView>(null);

  const [reason, setReason] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isValentineOfferVisible, setIsValentineOfferVisible] = useState(false);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[15]),
  };

  // Data fetching with optimized options
  const { data: availableItems } = useFetchAvailableItems({
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
  const { data: user } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: initData } = useFetchInitData({
    select: selectInitData, // Memoized selector
    staleTime: 5 * 60 * 1000,
  });
  const isOfferActive = useMemo(
    () =>
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.isOfferActive
        ? availableItems?.hasPremium === false
        : false,
    [
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.isOfferActive,
      availableItems?.hasPremium,
    ]
  );

  // Memoized purchasedAnyItems
  const purchasedAnyItems = useMemo(() => {
    return (
      availableItems?.hasPremium ||
      (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
      (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
      (availableItems?.itemsAvailable.readReceipt ?? 0) > 0 ||
      (availableItems?.itemsAvailable.shortcutProfile ?? 0) > 0 ||
      (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0
    );
  }, [
    availableItems?.hasPremium,
    availableItems?.itemsAvailable.compliment,
    availableItems?.itemsAvailable.superlike,
    availableItems?.itemsAvailable.readReceipt,
    availableItems?.itemsAvailable.shortcutProfile,
    availableItems?.itemsAvailable.twoXMemes,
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
            offer_type: isOfferActive ? 'weekly' : 'none',
          },
        });
    },
    [
      initData?.isMonetizationEnabled,
      navigation,
      onPaymentSuccess,
      isOfferActive,
    ]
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

  const dismissValentineOffer = useCallback(() => {
    setIsValentineOfferVisible(false);
    primitiveStorage.set(
      MetaInfoStorageKeys.ValentineOfferDismissTs,
      Date.now()
    );
  }, []);

  const onPressValentineOffers = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        source: 'Premium Offer PIP',
        offer_type: isOfferActive ? 'weekly' : 'none',
      },
    });
    navigateToOffers();
    dismissValentineOffer();
  }, [navigateToOffers, dismissValentineOffer, isOfferActive]);

  const onPressPremiumCard = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        'clicked on': 'chip',
        offer_type: isOfferActive ? 'weekly' : 'none',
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
    initData?.isMonetizationEnabled,
    availableItems?.hasPremium,
    navigation,
    navigateToPricing,
    isOfferActive,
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
  // Valentine offer logic
  useEffect(() => {
    if (
      availableItems?.hasPremium ||
      (!initData?.isWomensDayCampaignActive && !isOfferActive)
    ) {
      return;
    }
    const valentineOfferDismissTs = primitiveStorage.getNumber(
      MetaInfoStorageKeys.ValentineOfferDismissTs
    );
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    if (
      !valentineOfferDismissTs ||
      now - valentineOfferDismissTs > twentyFourHours
    ) {
      setIsValentineOfferVisible(true);
    }
  }, [
    availableItems?.hasPremium,
    initData?.isWomensDayCampaignActive,
    isOfferActive,
  ]);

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
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (!introShown) {
        e.preventDefault();
      }
    });
    return () => {
      listener();
    };
  }, [introShown, navigation]);
  const offerEndTime = useMemo(() => {
    return (
      new Date(
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.offerValidityDate
      )?.getTime() || 0
    );
  }, [initData]);

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const shortcutProducts: string[] = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return [];
    const skuList = data[data.length - 1].shortcutProducts;
    return Platform.OS === 'ios' ? skuList.ios : skuList.android;
  }, [profilesList]);

  useEffect(() => {
    const hasShortcutInApi = shortcutProducts.length > 0;
    const shortcutIndex = PREMIUM_MAP.findIndex(
      (item) => item.key === 'SHORTCUT_PROFILE'
    );
    if (hasShortcutInApi && shortcutIndex === -1) {
      PREMIUM_MAP.unshift({
        title: 'Shortcut',
        icon: require('@images/shortcut/purchase-shortcut.webp'),
        key: 'SHORTCUT_PROFILE',
      });
    } else if (!hasShortcutInApi && shortcutIndex !== -1) {
      PREMIUM_MAP.splice(shortcutIndex, 1);
    }
  }, [shortcutProducts.length]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <ScrollView
            bounces={false}
            scrollEnabled={introShown}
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
                        icon={item.icon}
                        title={item.title}
                        discount={
                          initData?.purchaseScreenOffersMap?.SUBSCRIPTION
                            ?.discount
                        }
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
                  <Show when={!!initData?.isWomensDayCampaignActive}>
                    <Pressable
                      style={styles.premiumNudgeWrapper}
                      onPress={onPressValentineOffers}
                    >
                      <View style={styles.premiumNudgeTip}>
                        <Tip
                          color={colors.primary.blueShadesBlue_10}
                          size={8}
                          tipPosition="up"
                        />
                      </View>
                      <View style={styles.premiumNudge}>
                        <StyledText variant="b1-m">
                          {`Exclusive offer this Women's Day!`}
                        </StyledText>
                        <StyledText
                          style={{ color: colors.typography.onyx }}
                          variant="b2-m"
                        >
                          10% OFF on Premium Subscription
                        </StyledText>
                        <FastImage
                          source={require('@images/user-profile/crown-blue.webp')}
                          style={styles.premiumNudgeCrown}
                        />
                      </View>
                    </Pressable>
                  </Show>
                </>
              }
            >
              <View style={styles.purchaseCardWrap}>
                <StyledText style={styles.yoursubscriptionTitle} variant="h4">
                  Your subscription
                </StyledText>
                <PurchaseCard
                  navigateToSubscriptionDetails={onPressPremiumCard}
                  onSuccess={onPaymentSuccess}
                />
              </View>
              {/* <Show
                fallback={
                  <View style={styles.purchaseCardWrap}>
                    <StyledText
                      style={styles.yoursubscriptionTitle}
                      variant="h4"
                    >
                      Your subscription
                    </StyledText>
                    <PurchaseCard
                      navigateToSubscriptionDetails={onPressPremiumCard}
                      onSuccess={onPaymentSuccess}
                    />
                  </View>
                }
                when={
                  availableItems?.hasPremium === false &&
                  shortcutProducts.length > 0 &&
                  (availableItems?.itemsAvailable.shortcutProfile ?? 0) === 0 
                }
              >
                <View style={{ paddingHorizontal: 20, paddingTop: 24 }}>
                  <StyledText style={styles.yoursubscriptionTitle} variant="h4">
                    Your subscription
                  </StyledText>
                  <ScrollView
                    horizontal
                    contentContainerStyle={{ flexDirection: 'row' }}
                    showsHorizontalScrollIndicator={false}
                  >
                    <MonetizationCard
                      key={'SHORTCUT_PROFILE'}
                      icon={require('@images/shortcut/purchase-shortcut.webp')}
                      title={'Shortcut'}
                      onPress={() => navigateToPricing('SHORTCUT_PROFILE')}
                    />
                    <View style={styles.purchaseCardWrap}>
                      <PurchaseCard
                        navigateToSubscriptionDetails={onPressPremiumCard}
                        onSuccess={onPaymentSuccess}
                      />
                    </View>
                  </ScrollView>
                </View>
              </Show> */}
            </Show>
            {cardList}
            <FooterCard />
          </ScrollView>
          <Show
            when={
              initData?.isWomensDayCampaignActive ||
              (isOfferActive && Platform.OS == 'android')
                ? isValentineOfferVisible
                : null
            }
          >
            <Pressable
              style={styles.valentineOfferWrapper}
              onPress={onPressValentineOffers}
            >
              <ValentineOfferCard
                dismissModal={dismissValentineOffer}
                discount={
                  initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.discount
                }
                subTitle={
                  offerEndTime ? (
                    <Timer
                      color={colors.background.tidalGreen}
                      colors={colors.background.tidalGreen}
                      prefix="Ends in "
                      timeInMs={offerEndTime - Date.now()}
                      onTimeEnd={dismissValentineOffer}
                    />
                  ) : null
                }
              />
            </Pressable>
          </Show>
          <Header opacity={opacity} />
          <Show when={!introShown}>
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
            onClose={() => setIsInvoiceModalVisible(false)}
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
    </BottomSheetProvider>
  );
};

export default React.memo(UserProfileOverviewScreen);
