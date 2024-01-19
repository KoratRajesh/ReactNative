import { Dimensions, Modal, Pressable, View } from 'react-native';

import {
  ComingSoonModal,
  Header,
  EarlyUserCard,
  MonetizationCard,
  PremiumCard,
  InstagramExploreCard,
  AppRatingCard,
  FooterCard,
  PurchaseCard,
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
  useUserDetailsQuery,
} from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import { useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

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
  const { data: isMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMonetizationEnabled,
  });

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

  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const navigateToEditProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Early user card - Edit profile',
    });
    navigation.navigate('UserProfileEdit', { incognitoStatus: false });
  };

  const navigateToUgc = () => {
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
  };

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
    if (!isMonetizationEnabled) {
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
    if (!isMonetizationEnabled) {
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
  useEffect(() => {
    if (route.params && route.params.initialCard) {
      paymentCardsRef.current?.scrollTo({
        x: CARD_WIDTH * CARDS_MAP[route.params.initialCard] - 12.5,
        animated: false,
      });
    }
  }, [route.params]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <Header scrollOffset={scrollOffset} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.listWrapper}
          >
            <Show when={purchasedAnyItems}>
              <PurchaseCard />
            </Show>
            <InstagramExploreCard />
            <AppRatingCard />
            <EarlyUserCard onPress={navigateToEditProfile} />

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
            <Show when={!!initData?.isReferralFlowEnabled}>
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
            </Show>
            <View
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
            </View>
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
    </BottomSheetProvider>
  );
};

export default UserProfileOverviewScreen;
