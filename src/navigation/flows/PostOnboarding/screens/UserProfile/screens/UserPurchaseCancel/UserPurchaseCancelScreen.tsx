import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomSheetRef,
  BottomSheet,
  BottomSheetProvider,
  Chip,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import {
  useAppAssets,
  useCancelSubscriptionMutation,
  useFetchAvailableItems,
  useFetchInitData,
} from '@hooks';
import FastImage from 'react-native-fast-image';
import { useRef, useState } from 'react';
import { OtherReasonsSheet } from './components';
import { deepLinkToSubscriptions } from 'react-native-iap';
import { AnalyticsManager, EventEnum } from '@managers';

const UserPurchaseCancelScreen = ({ navigation }: Props) => {
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['cancelCat'],
  });
  const { mutateAsync } = useCancelSubscriptionMutation({});
  const { data: cancelReasons } = useFetchInitData({
    select: (state) => state.cancelSubscription,
  });
  const { data } = useFetchAvailableItems({
    select: (state) => state.premiumDetails,
  });

  const [selectedChip, setSelectedChip] = useState('');
  const reasonsSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SubscriptionCancelReasonScreen,
      eventName: 'Back button',
      properties: {
        entitlement_id: data?.entitlementId ?? -1,
        sku_id: data?.skuId ?? '',
      },
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  if (!cancelReasons) {
    return <ScreenFrame />;
  }
  const renderReasons = cancelReasons.map((reason) => {
    const onPress = () => {
      if (reason === 'Others') {
        setSelectedChip('');
        reasonsSheetRef.current?.present();
      } else {
        setSelectedChip(reason);
      }
    };
    return (
      <Chip
        key={reason}
        isSelected={selectedChip === reason}
        label={reason}
        onPress={onPress}
      />
    );
  });
  const logBottomSheetEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SubscriptionCancelPopupReason,
      eventName,
      properties: {
        entitlement_id: data?.entitlementId ?? -1,
        sku_id: data?.skuId ?? '',
      },
    });
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyles]}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              size="md"
              icon={
                <BackWithShaftIcon
                  color={colors.blueTypo}
                  size={dimensions[4]}
                />
              }
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">But why?</OutlinedText>
          </View>
          <View style={styles.cardWrapper}>
            <FastImage
              style={styles.catGif}
              source={{
                uri: gif,
              }}
            />
            <View style={{ gap: 16 }}>
              <StyledText style={{ paddingLeft: 20 }} variant="h4">
                Select a reason
              </StyledText>
              <View style={styles.cancelReasons}>{renderReasons}</View>
            </View>
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <BaseButton
            isDisabled={!selectedChip}
            label="Continue with Cancellation"
            onPress={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SubscriptionCancelReasonScreen,
                eventName: 'Continue with Cancellation',
                properties: {
                  reason: selectedChip,
                  entitlement_id: data?.entitlementId ?? -1,
                  sku_id: data?.skuId ?? '',
                },
              });
              mutateAsync({
                cancel_reason: selectedChip,
                entitlement_id: data?.entitlementId as number,
              });
              deepLinkToSubscriptions({ sku: data?.skuId });
              navigateToPreviousScreen();
            }}
          />
        </View>
        <BottomSheet ref={reasonsSheetRef}>
          <OtherReasonsSheet
            onPressBack={() => {
              logBottomSheetEvent('Back button');
              reasonsSheetRef.current?.dismiss();
            }}
            onPressSubmit={(reason) => {
              logBottomSheetEvent('Continue with Cancellation');
              setSelectedChip(reason);
              reasonsSheetRef.current?.dismiss();
              mutateAsync({
                cancel_reason: selectedChip,
                entitlement_id: data?.entitlementId as number,
              });
              deepLinkToSubscriptions({ sku: data?.skuId });
              navigateToPreviousScreen();
            }}
          />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UserPurchaseCancelScreen;
