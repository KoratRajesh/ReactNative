import { Dimensions, Modal, Pressable, View } from 'react-native';

import {
  ComingSoonModal,
  Header,
  MonetizationCard,
  PremiumCard,
  InstagramExploreCard,
  AppRatingCard,
  FooterCard,
  PurchaseCard,
  InviteYourCrushCard,
} from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
} from '@components';

import * as Haptics from 'expo-haptics';

import styles from './styles';
import { colors, dimensions } from '@foundation';
import {
  InviteConnectionsBottomSheet,
  MemeOfficerCard,
  PaymentInvoiceModal,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchMemeOfficerData,
  useFetchReferralCard,
  useUserDetailsQuery,
} from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import {
  RatingReviewAnswerContent,
  RatingReviewInterventionContent,
} from '@navigation/flows/PostOnboarding/interventions';

// Duration of each frame if the app is run in 60 FPS.
const CARD_WIDTH = Dimensions.get('window').width * 0.8;
const CARDS_MAP = {
  SUBSCRIPTION: 0,
  SUPERLIKE: 1,
  COMPLIMENT: 2,
  TWO_X_MEMES: 0,
};
const UserProfileOverviewScreen = ({ navigation, route }: Props) => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const ratingReviewRef = useRef<BottomSheetRef>(null);

  const textReviewRef = useRef<BottomSheetRef>(null);

  const [reason, setReason] = useState('');
  const { data } = useFetchInitData({});
  const { data: referralData } = useFetchReferralCard();
  const { data: isWhitelistedUser } = useUserDetailsQuery({
    select: (data) => data.isWhitelistedUser,
    notifyOnChangeProps: ['data'],
  });

  const { data: availableItems } = useFetchAvailableItems();
  const { data: user } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
  });

  const { data: initData } = useFetchInitData({
    select: (data) => ({
      config: data.userAppConfig,
      isUgcEnabled: data.isUgcEnabled,
      isReferralFlowEnabled: data.isReferralFlowEnabled,
    }),
  });

  const purchasedAnyItems =
    availableItems?.hasPremium ||
    (availableItems?.itemsAvailable.compliment ?? 0) > 0 ||
    (availableItems?.itemsAvailable.superlike ?? 0) > 0 ||
    (availableItems?.itemsAvailable.twoXMemes ?? 0) > 0;

  const paymentCardsRef = useRef<ScrollView>(null);
  const [comingSoonModalVisible, setComingSoonModalVisible] = useState(false);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const scrollOffset = useSharedValue(0);

  const navigateToCreateHandle = () => {
    handleSheetRef.current?.present();
  };

  const navigateToMemeProfile = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  }, [navigation]);

  const navigateToUgc = useCallback(() => {
    if (!user) {
      return;
    }
    if (user.type === 'UGC_FEATURED_CREATOR') {
      if (user.handleName) {
        navigateToMemeProfile();
      } else {
        handleSheetRef.current?.present();
      }
    } else if (user.type === 'UGC_NORMAL_CREATOR') {
      if (initData?.config && !initData?.config?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  }, [initData?.config, navigateToMemeProfile, navigation, user]);

  const onSuccess = () => {
    navigateToMemeProfile();
  };

  const onPaymentSuccess = (
    groupType: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(groupType);
    setInvoiceTitle(label);
    setIsInvoiceModalVisible(true);
  };
  const navigateToPricing = (
    groupType:
      | 'ALL'
      | 'COMPLIMENT'
      | 'SUPERLIKE'
      | 'TWO_X_MEMES'
      | 'SUBSCRIPTION'
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: groupType.toLowerCase(),
      properties: {
        clicked_on: 'Card',
        groupType,
      },
    });
    if (!data?.isMonetizationEnabled) {
      setComingSoonModalVisible(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: groupType,
          isSwipeable: true,
          onSuccess: onPaymentSuccess,
        },
      });
    }
  };

  const onPressPremiumCard = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        clicked_on: 'Card',
      },
    });
    if (!data?.isMonetizationEnabled) {
      setComingSoonModalVisible(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      if (availableItems?.hasPremium) {
        navigation.navigate('UserPurchaseDetails');
      } else {
        navigateToPricing('SUBSCRIPTION');
      }
    }
  };

  const onDismissRatingReview = () => {
    ratingReviewRef.current?.dismiss();
  };

  const onSelectOtherReasonRatingModal = (reason: string) => {
    setReason(reason);
    textReviewRef.current?.present();
  };
  const onPressBack = (shouldDismiss: boolean) => {
    if (shouldDismiss) {
      ratingReviewRef.current?.dismiss();
    }
    setTimeout(
      () => {
        textReviewRef.current?.dismiss();
      },
      shouldDismiss ? 500 : 0
    );
  };

  const onPressRate = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'App Review Button',
    });
    ratingReviewRef.current?.present();
  };

  const onPressInviteCrush = useCallback(() => {
    navigation.navigate('InviteYourCrush', {
      screen: 'InviteInstructions',
    });
  }, [navigation]);

  useEffect(() => {
    if (route.params && route.params.initialCard) {
      paymentCardsRef.current?.scrollTo({
        x: CARD_WIDTH * CARDS_MAP[route.params.initialCard] - 12.5,
        animated: false,
      });
    }
  }, [route.params]);

  const cardList = useMemo(() => {
    const list = [] as React.JSX.Element[];

    const referralCard = (
      <View style={{ paddingHorizontal: 20 }}>
        <ReferralCard
          variant="blue"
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
      <View
        style={{
          paddingHorizontal: dimensions[5],
        }}
      >
        <MemeOfficerCard
          navigateToCreateHandle={navigateToCreateHandle}
          navigateToMemeProfile={navigateToUgc}
          parent="user profile"
          user={user!}
          navigateToAddMemes={(images) => {
            navigation.navigate('UGC', {
              screen: 'MemeTagging',
              params: { images },
            });
          }}
        />
      </View>
    );

    const inviteCrushCard = (
      <View
        style={{
          paddingHorizontal: dimensions[5],
        }}
      >
        <InviteYourCrushCard onPressInviteCrush={onPressInviteCrush} />
      </View>
    );

    const spacingView = (
      <View
        style={{
          height: 20,
        }}
      />
    );

    if (!data?.userAppConfig.clickedInstagramFollow) {
      list.push(spacingView);
      list.push(<InstagramExploreCard />);
    }
    if (user?.state === 'NO_UGC_MEME_UPLOADED') {
      list.push(spacingView);
      list.push(referralCard);
      list.push(spacingView);
      list.push(inviteCrushCard);
      list.push(spacingView);
      list.push(ugcCard);
    } else if (referralData?.progressBarDetails.invitedCount === 0) {
      list.push(spacingView);
      list.push(ugcCard);
      list.push(spacingView);
      list.push(referralCard);
      list.push(spacingView);
      list.push(inviteCrushCard);
    } else {
      list.push(spacingView);
      list.push(ugcCard);
      list.push(spacingView);
      list.push(referralCard);
      list.push(spacingView);
      list.push(inviteCrushCard);
    }
    if (data?.userAppConfig.clickedInstagramFollow) {
      list.push(spacingView);
      list.push(<InstagramExploreCard />);
    }
    if (data?.showRatingCard) {
      list.push(spacingView);
      list.push(<AppRatingCard onPressRate={onPressRate} />);
    }

    return list;
  }, [
    data?.showRatingCard,
    data?.userAppConfig.clickedInstagramFollow,
    navigateToUgc,
    navigation,
    onPressInviteCrush,
    referralData?.progressBarDetails.invitedCount,
    user,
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
            <Show when={purchasedAnyItems}>
              <PurchaseCard
                navigateToSubscriptionDetails={onPressPremiumCard}
              />
            </Show>
            <Show when={isWhitelistedUser ?? true ? !purchasedAnyItems : false}>
              <ScrollView
                ref={paymentCardsRef}
                horizontal
                pagingEnabled
                contentContainerStyle={styles.monetizationWrapper}
                decelerationRate={0}
                showsHorizontalScrollIndicator={false}
                snapToAlignment="center"
                snapToInterval={CARD_WIDTH + 25}
              >
                {/* Premium cards start */}
                <Pressable onPress={onPressPremiumCard}>
                  <PremiumCard />
                </Pressable>
                <MonetizationCard
                  icon={require('@images/user-profile/SuperlikeCircle.webp')}
                  metaText="Use Supervibe and be shown at the top of their likes"
                  title="SUPERVIBE"
                  onPress={() => navigateToPricing('SUPERLIKE')}
                />
                <MonetizationCard
                  icon={require('@images/user-profile/ThunderCircle.webp')}
                  metaText="Tell them why you like them before you match"
                  title="COMPLIMENT"
                  onPress={() => navigateToPricing('COMPLIMENT')}
                />
                {/* Premium cards end */}
              </ScrollView>
            </Show>
            {cardList}

            {/* <Show when={!!initData?.isReferralFlowEnabled}>
              <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
                <ReferralCard
                  variant="blue"
                  onPressInvite={() => {
                    AnalyticsManager.logEvent({
                      eventType: EventEnum.MyProfileScreen,
                      eventName: 'Invite friends',
                    });
                    referralSheetRef.current?.present();
                  }}
                />
              </View>
            </Show> */}
            {/* <View
              style={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[6],
              }}
            >
              <Show when={!!user}>
                <Show when={!!initData?.isUgcEnabled}>
                  <View style={{ marginBottom: 20 }}>
                    <MemeOfficerCard
                      navigateToCreateHandle={navigateToCreateHandle}
                      navigateToMemeProfile={navigateToUgc}
                      parent="user profile"
                      user={user!}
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
            </View> */}
            <FooterCard />
          </ScrollView>
        </View>
        <BottomSheet
          ref={handleSheetRef}
          enablePanDownToClose={false}
          snapPoints={['100%']}
        >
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
          onDismiss={() => {
            console.log('');
          }}
        />
        {comingSoonModalVisible ? (
          <View
            style={{
              position: 'absolute',
              height: '100%',
              width: '100%',
              backgroundColor: colors.transparent,
            }}
          />
        ) : null}

        <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={comingSoonModalVisible}
        >
          <ComingSoonModal onClose={() => setComingSoonModalVisible(false)} />
        </Modal>
      </ScreenFrame>
      <BottomSheet ref={ratingReviewRef}>
        <RatingReviewInterventionContent
          onDismiss={onDismissRatingReview}
          onSelectedOther={onSelectOtherReasonRatingModal}
        />
      </BottomSheet>
      <BottomSheet ref={textReviewRef}>
        <RatingReviewAnswerContent reason={reason} onPressBack={onPressBack} />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default UserProfileOverviewScreen;
