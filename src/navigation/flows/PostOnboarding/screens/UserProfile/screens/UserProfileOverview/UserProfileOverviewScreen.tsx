import { Dimensions, Modal, Platform, Pressable, View } from 'react-native';

import {
  ComingSoonModal,
  Header,
  EarlyUserCard,
  MonetizationCard,
  PremiumCard,
  ReferralBottomSheet,
} from './components';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';

import * as Haptics from 'expo-haptics';

import styles from './styles';
import { colors, dimensions } from '@foundation';
import {
  MemeOfficerCard,
  PaymentInvoiceModal,
  ReferralCard,
} from '@navigation/flows/PostOnboarding/components';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchMemeOfficerData,
  useInviteSwipeContent,
  useUserDetailsQuery,
} from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import { useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';
const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const spotifyKeys = Constants.expoConfig?.extra?.spotifyKets;
const SCHEME = Constants.manifest?.scheme;
const useProxy = Constants.appOwnership === 'expo' && Platform.OS !== 'web';
console.log(SCHEME, useProxy);

// Duration of each frame if the app is run in 60 FPS.
const CARD_WIDTH = Dimensions.get('window').width * 0.8;
const CARDS_MAP = {
  SUBSCRIPTION: 0,
  SUPERLIKE: 1,
  COMPLIMENT: 2,
  TWO_X_MEMES: 0,
};
const UserProfileOverviewScreen = ({ navigation, route }: Props) => {
  const { clientId } = spotifyKeys;
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      responseType: AuthSession.ResponseType.Code,
      clientId: clientId,
      scopes: [
        'user-read-currently-playing',
        'user-read-recently-played',
        'user-read-playback-state',
        'user-top-read',
        'user-modify-playback-state',
        'streaming',
        'user-read-email',
        'user-read-private',
      ],
      usePKCE: true,
      redirectUri: 'exp://127.0.0.1:19000/',
    },
    discovery
  );
  useEffect(() => {
    console.log('response', response);
    console.log(request);
    if (response?.type === 'success') {
      const { code } = response.params;
      console.log(code);
    }
  }, [response, request]);
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const referralSheetRef = useRef<BottomSheetRef>(null);
  useInviteSwipeContent();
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

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: isUgcEnabled } = useFetchInitData({
    select: (data) => data.isUgcEnabled,
  });
  const { data: isReferralFlowEnabled } = useFetchInitData({
    select: (data) => data.isReferralFlowEnabled,
  });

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
    navigation.navigate('UserProfileEdit');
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
      if (config && !config?.ugcTncAccepted) {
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
            <EarlyUserCard onPress={navigateToEditProfile} />
            <Show when={isWhitelistedUser ?? true}>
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
                  <PremiumCard
                    hasPremium={availableItems?.hasPremium ?? false}
                    activeUntil={
                      availableItems?.premiumDetails?.subscriptionEndDate.split(
                        ','
                      )[0] as string
                    }
                  />
                </Pressable>
                <MonetizationCard
                  icon={require('@images/user-profile/SuperlikeCircle.webp')}
                  metaText="Really like someone? Use Supervibe to let them know :)"
                  title="SUPERVIBE"
                  onPress={() => navigateToPricing('SUPERLIKE')}
                />
                <MonetizationCard
                  icon={require('@images/user-profile/ThunderCircle.webp')}
                  metaText="Tell them why you like them before you match."
                  title="COMPLIMENT"
                  onPress={() => navigateToPricing('COMPLIMENT')}
                />
                {/* Premium cards end */}
              </ScrollView>
            </Show>
            <Show when={!!isReferralFlowEnabled}>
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
            <Pressable
              style={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[24],
                backgroundColor: colors.red,
                alignItems: 'center',
              }}
              onPress={() => promptAsync({})}
            >
              <StyledText>Hey there</StyledText>
            </Pressable>
            <View
              style={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[6],
              }}
            >
              <Show when={!!user}>
                <Show when={!!isUgcEnabled}>
                  <View style={{ marginBottom: 20 }}>
                    <MemeOfficerCard
                      navigateToCreateHandle={navigateToCreateHandle}
                      navigateToMemeProfile={navigateToUgc}
                      parent="user profile"
                      user={user!}
                      navigateToAddMemes={(images) => {
                        navigation.navigate('UGC', {
                          screen: 'AddTag',
                          params: { images },
                        });
                      }}
                    />
                  </View>
                </Show>
              </Show>
            </View>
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
        <BottomSheet ref={referralSheetRef}>
          <ReferralBottomSheet />
        </BottomSheet>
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

        <Modal transparent visible={isInvoiceModalVisible}>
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
