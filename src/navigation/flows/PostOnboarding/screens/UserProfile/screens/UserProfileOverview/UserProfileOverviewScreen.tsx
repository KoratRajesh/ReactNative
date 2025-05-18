import * as Haptics from 'expo-haptics';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppRatingCard,
  FooterCard,
  Header,
  InstagramExploreCard,
  InviteYourCrushCard,
  MonetizationCard,
  PersonalityInsightsCard,
  PurchaseCard,
  ValentineOfferCard,
} from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import {
  InviteConnectionsBottomSheet,
  MemeOfficerCard,
  PaymentInvoiceModal,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import type { PremiumMap, Props } from './types';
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
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchUgcProfile,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { CreateHandleBottomSheet } from './components';
import FastImage from '@d11/react-native-fast-image';
import { InitData, PurchasableGroupTypes } from '@types';
import { ScrollView } from 'react-native-gesture-handler';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSharedValue } from 'react-native-reanimated';
import { createSelector } from 'reselect';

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
    title: 'Premium',
    icon: require('@images/user-profile/PremiumCrown.webp'),
    key: 'SUBSCRIPTION',
  },
  {
    title: 'Supervibes',
    icon: require('@images/user-profile/SuperlikeCircle.webp'),
    key: 'SUPERLIKE',
  },
  {
    icon: require('@images/user-profile/ThunderCircle.webp'),
    key: 'COMPLIMENT',
    title: 'Compliments',
  },
  {
    icon: require('@images/user-profile/two-x-profile.webp'),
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
  const scrollOffset = useSharedValue(0);

  // Data fetching with optimized options
  const { data: availableItems } = useFetchAvailableItems({
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
  const { data: user } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
    staleTime: 5 * 60 * 1000,
  });
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const { data: initData } = useFetchInitData({
    select: selectInitData, // Memoized selector
    staleTime: 5 * 60 * 1000,
  });

  const lastPage = insights?.pages?.length
    ? insights.pages[insights.pages.length - 1]
    : undefined;
  const firstInsightGenerated = lastPage?.firstInsightGenerated;

  // Memoized purchasedAnyItems
  const purchasedAnyItems = useMemo(() => {
    return (
      availableItems?.hasPremium ||
      (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
      (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
      (availableItems?.itemsAvailable.readReceipt ?? 0) > 0 ||
      (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0
    );
  }, [
    availableItems?.hasPremium,
    availableItems?.itemsAvailable.compliment,
    availableItems?.itemsAvailable.superlike,
    availableItems?.itemsAvailable.readReceipt,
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
    (groupType: PurchasableGroupTypes | 'ALL') => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: groupType.toLowerCase(),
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
        },
      });
    },
    [initData?.isMonetizationEnabled, navigation, onPaymentSuccess]
  );

  const navigateToOffers = useCallback(() => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SUBSCRIPTION',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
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
    navigateToOffers();
    dismissValentineOffer();
  }, [navigateToOffers, dismissValentineOffer]);

  const onPressPremiumCard = useCallback(() => {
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

  const onTapPersonalityInsightsCard = useCallback(() => {
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
      params: {},
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Insights card',
    });
  }, [navigation]);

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
  useFocusEffect(
    useCallback(() => {
      if (availableItems?.hasPremium || !initData?.isWomensDayCampaignActive) {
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
      return () => {
        dismissValentineOffer();
      };
    }, [
      availableItems?.hasPremium,
      initData?.isWomensDayCampaignActive,
      dismissValentineOffer,
    ])
  );

  const cardList = useMemo(() => {
    const list = [] as React.JSX.Element[];

    const personalityInsightsCard = (
      <View style={styles.viewSpacing}>
        <PersonalityInsightsCard onTapCard={onTapPersonalityInsightsCard} />
      </View>
    );

    const referralCard = (
      <View style={styles.viewSpacing}>
        <ReferralCard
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
      <Show when={!!user}>
        <Show when={!!initData?.isUgcEnabled}>
          <View style={styles.memeSectionView}>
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
          </View>
        </Show>
      </Show>
    );

    const inviteCrushCard = (
      <View style={styles.viewSpacing}>
        <InviteYourCrushCard />
      </View>
    );

    const spacingView = <View style={styles.spacingView} />;
    if (insights && firstInsightGenerated) {
      list.push(spacingView);
      list.push(personalityInsightsCard);
    }

    if (!initData?.userAppConfig.clickedInstagramFollow) {
      list.push(spacingView);
      list.push(<InstagramExploreCard />);
    }
    if (user?.state === 'NO_UGC_MEME_UPLOADED') {
      list.push(spacingView);
      list.push(referralCard);
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(spacingView);
        list.push(inviteCrushCard);
      }
      list.push(spacingView);
      list.push(ugcCard);
      if (initData?.userAppConfig.clickedInstagramFollow) {
        list.push(spacingView);
        list.push(<InstagramExploreCard />);
      }
    } else {
      list.push(spacingView);
      list.push(referralCard);
      if (initData?.isInviteYourCrushFlowEnabled) {
        list.push(spacingView);
        list.push(inviteCrushCard);
      }

      if (initData?.userAppConfig.clickedInstagramFollow) {
        list.push(spacingView);
        list.push(<InstagramExploreCard />);
      }
      list.push(spacingView);
      list.push(ugcCard);
    }

    if (initData?.showRatingCard) {
      list.push(spacingView);
      list.push(<AppRatingCard onPressRate={onPressRate} />);
    }

    return list;
  }, [
    firstInsightGenerated,
    initData?.isInviteYourCrushFlowEnabled,
    initData?.isUgcEnabled,
    initData?.showRatingCard,
    initData?.userAppConfig.clickedInstagramFollow,
    insights,
    navigateToUgc,
    navigation,
    onTapPersonalityInsightsCard,
    user,
    navigateToCreateHandle,
    onPressRate,
  ]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <Header scrollOffset={scrollOffset} />
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            style={styles.listWrapper}
          >
            <Show
              when={purchasedAnyItems}
              fallback={
                <>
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
                        onPress={() => navigateToPricing(item.key)}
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
              <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
                <PurchaseCard
                  navigateToSubscriptionDetails={onPressPremiumCard}
                  onSuccess={onPaymentSuccess}
                />
              </View>
            </Show>
            {cardList}
            <FooterCard />
          </ScrollView>
          <Show
            when={
              initData?.isWomensDayCampaignActive ? isValentineOfferVisible : null
            }
          >
            <Pressable
              style={styles.valentineOfferWrapper}
              onPress={onPressValentineOffers}
            >
              <ValentineOfferCard dismissModal={dismissValentineOffer} />
            </Pressable>
          </Show>
        </View>
        <BottomSheet ref={handleSheetRef} snapPoints={['36%']}>
          <CreateHandleBottomSheet
            closeBottomSheet={() => handleSheetRef.current?.dismiss()}
            onSuccess={onSuccess}
          />
        </BottomSheet>
        <InviteConnectionsBottomSheet ref={referralSheetRef} showRewardCard />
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
