import { Modal, ScrollView, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import {
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  StyledText,
  TextButton,
  TextDivider,
} from '@components';
import {
  AppleSignInButton,
  Form,
  GSignInButton,
  MultipleAccBlockerModal,
} from './components';

import styles from './styles';
import { dimensions, gradients } from '@foundation';

import type { ConnectedAccModalData, LoginFormRef, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { SafetyBottomSheet } from '@navigation/flows';
import { useRef, useState } from 'react';
import { ConnectedProfile } from '@api/v1/auth/types';

const PhoneNumberScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const formRef = useRef<LoginFormRef>(null);
  const headerStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const [connectedAccModalData, setConnectedAccModalData] =
    useState<ConnectedAccModalData>({
      isVisible: false,
      data: [],
    });
  const closeModal = () => {
    setConnectedAccModalData({
      isVisible: false,
      data: [],
    });
  };
  const navigateToOTPScreen = (phoneNumber: string) => {
    navigation.navigate('OTP', { phoneNumber });
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Phone Number Entered',
    });
  };

  const navigateToConnectedAccounts = (data: ConnectedProfile[]) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MultipleAccountBlocker,
      eventName: 'Appeared',
      properties: {
        device_id: AnalyticsManager.deviceKey,
      },
    });
    setConnectedAccModalData({
      data,
      isVisible: true,
    });
  };

  AnalyticsManager.startRecording();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const onSelectUser = (userLoginMethod: string) => {
    closeModal();
    formRef.current?.saveNumber(userLoginMethod.slice(3));
  };
  return (
    <>
      <BottomSheetProvider>
        <ScreenFrame screenName="Phone number screen">
          <LinearGradient
            colors={gradients.darkBlue}
            style={[styles.header, headerStyle]}
          >
            <FastImage
              source={require('@images/common/doodle-white.webp')}
              style={styles.headerDoodle}
            />
            <FastImage
              source={require('@images/phone-number-screen/doge.webp')}
              style={styles.doge}
            />
            <View>
              <StyledText style={styles.title} variant="h-ultra">
                Swipe memes,
              </StyledText>
              <StyledText style={styles.title} variant="h-ultra">
                not people
              </StyledText>
            </View>
          </LinearGradient>
          <ScrollView
            contentContainerStyle={styles.contentWrapper}
            keyboardShouldPersistTaps="handled"
          >
            <Form
              ref={formRef}
              navigateToConnectedAccounts={navigateToConnectedAccounts}
              onSubmit={navigateToOTPScreen}
            />

            <TextDivider text="or continue with" variant="blue" />
            <View style={styles.socialButtonsWrapper}>
              <GSignInButton
                navigateToConnectedAccounts={navigateToConnectedAccounts}
              />
              <AppleSignInButton
                navigateToConnectedAccounts={navigateToConnectedAccounts}
              />
            </View>
          </ScrollView>
          <View style={styles.safetyText}>
            <TextButton
              label="Your login information is private"
              size="md"
              onPress={() => bottomSheetRef.current?.present()}
            />
          </View>
          <SafetyBottomSheet
            ref={bottomSheetRef}
            body="It will be associated with your Schmooze profile. We never share this with anyone and it won’t be on your profile."
            title="How do we use login information?"
            onClose={() => {
              bottomSheetRef.current?.dismiss();
            }}
          />
        </ScreenFrame>
      </BottomSheetProvider>
      <Modal
        animationType="slide"
        transparent={false}
        visible={connectedAccModalData.isVisible}
      >
        <MultipleAccBlockerModal
          data={connectedAccModalData.data}
          onClose={closeModal}
          onSelectUser={onSelectUser}
        />
      </Modal>
    </>
  );
};

export default PhoneNumberScreen;
