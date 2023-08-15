import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  Chip,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import {
  useCancelSubscriptionMutation,
  useFetchAvailableItems,
  useFetchInitData,
} from '@hooks';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { OtherReasonsSheet } from './components';
import { deepLinkToSubscriptions } from 'react-native-iap';

const UserPurchaseCancelScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useCancelSubscriptionMutation({});
  const { data: cancelReasons } = useFetchInitData({
    select: (state) => state.cancelSubscription,
  });
  const { data: entitlementId } = useFetchAvailableItems({
    select: (state) => state.premiumDetails.entitlementId,
  });

  const [selectedChip, setSelectedChip] = useState('');
  const reasonsSheetRef = useRef<BottomMenuSheetRef>(null);

  const navigateToPreviousScreen = () => {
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
            <StyledText variant="h2">But why?</StyledText>
          </View>
          <View style={styles.cardWrapper}>
            <Image
              source={require('@gif/user-profile/cancelCat.gif')}
              style={styles.catGif}
            />
            <View style={styles.cancelReasons}>{renderReasons}</View>
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <BaseButton
            isDisabled={!selectedChip}
            label="Cancel Subscription"
            onPress={() => {
              mutateAsync({
                cancel_reason: selectedChip,
                entitlement_id: entitlementId as number,
              });
              deepLinkToSubscriptions({});
              navigateToPreviousScreen();
            }}
          />
        </View>
        <BottomSheet ref={reasonsSheetRef}>
          <OtherReasonsSheet
            onPressBack={() => reasonsSheetRef.current?.close()}
            onPressSubmit={(reason) => {
              setSelectedChip(reason);
              reasonsSheetRef.current?.dismiss();
            }}
          />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UserPurchaseCancelScreen;
