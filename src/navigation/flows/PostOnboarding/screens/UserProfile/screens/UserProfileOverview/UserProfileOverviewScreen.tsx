import { Dimensions, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ComingSoonModal,
  Header,
  EarlyUserCard,
  MonetizationCard,
  PremiumCard,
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
  MemeOfficerCard,
  PaymentInvoiceModal,
} from '@navigation/flows/PostOnboarding/components';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchMemeOfficerData,
  useInviteSwipeContent,
} from '@hooks';
import type { Props } from './types';
import { CreateHandleBottomSheet } from './components';
import { useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { formatDate } from '../../utils';
import { SKU } from '@types';

// Duration of each frame if the app is run in 60 FPS.
const SPACING_FOR_CARD_INSET = Dimensions.get('window').width * 0.1 - 15;
const CARD_WIDTH = Dimensions.get('window').width * 0.8;

const UserProfileOverviewScreen = ({ navigation }: Props) => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const { bottom } = useSafeAreaInsets();
  useInviteSwipeContent();
  const { data: isMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMonetizationEnabled,
  });
  const { data: availableItems } = useFetchAvailableItems();
  const wrapperStyle = { paddingBottom: Math.max(dimensions[10], bottom) };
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
  const [comingSoonModalVisible, setComingSoonModalVisible] = useState(false);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [sku, setSKU] = useState<SKU>();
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
      if (!config?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  };

  const onSuccess = () => {
    navigateToMemeProfile();
  };

  const onPaymentSuccess = (sku: SKU) => {
    setSKU(sku);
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
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'ALL',
            isSwipeable: true,
          },
        });
      }
    }
  };

  useEffect(() => {
    if (sku) {
      setIsInvoiceModalVisible(true);
    }
  }, [sku]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <Header scrollOffset={scrollOffset} />
          <ScrollView style={[wrapperStyle, styles.listWrapper]}>
            <EarlyUserCard onPress={navigateToEditProfile} />
            <ScrollView
              horizontal
              pagingEnabled // Enable paging
              contentContainerStyle={styles.monetizationWrapper}
              decelerationRate={0} // Disable deceleration
              showsHorizontalScrollIndicator={false}
              snapToAlignment="center" // Snap to the center
              snapToInterval={CARD_WIDTH + 20} // Calculate the size for a card including marginLeft and marginRight
              contentInset={{
                // iOS ONLY
                top: 0,
                left: SPACING_FOR_CARD_INSET, // Left spacing for the very first card
                bottom: 0,
                right: SPACING_FOR_CARD_INSET, // Right spacing for the very last card
              }}
            >
              {/* Premium cards start */}
              <Pressable onPress={onPressPremiumCard}>
                <PremiumCard
                  hasPremium={availableItems?.hasPremium ?? false}
                  activeUntil={formatDate(
                    availableItems?.premiumDetails
                      ?.subscriptionEndDate as string
                  )}
                  navigateToPricing={() =>
                    navigation.navigate('UserPurchaseDetails')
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
            <View
              style={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[6],
              }}
            >
              <Show when={!!user}>
                <Show when={!!isUgcEnabled}>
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
        <Modal
          transparent
          animationType="fade"
          visible={comingSoonModalVisible}
        >
          <ComingSoonModal onClose={() => setComingSoonModalVisible(false)} />
        </Modal>
        <Show when={!!sku}>
          <PaymentInvoiceModal
            isModalVisible={isInvoiceModalVisible}
            title="Lola paloza"
            type={sku ? sku.groupType : ''}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Show>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UserProfileOverviewScreen;
