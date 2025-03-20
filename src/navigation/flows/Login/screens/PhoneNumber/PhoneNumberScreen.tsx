import { ScrollView, View } from 'react-native';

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
import { AppleSignInButton, Form, GSignInButton } from './components';

import styles from './styles';
import { dimensions, gradients } from '@foundation';

import type { LoginFormRef, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { SafetyBottomSheet } from '@navigation/flows';
import { useEffect, useRef, useState } from 'react';
import { ConnectedProfile } from '@api/v1/auth/types';

const PhoneNumberScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const formRef = useRef<LoginFormRef>(null);
  const headerStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const [number, setNumber] = useState('');
  const navigateToOTPScreen = (phoneNumber: string) => {
    navigation.navigate('OTP', { phoneNumber });
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Phone Number Entered',
    });
  };
  const onSelectUser = (userLoginMethod: string) => {
    formRef.current?.saveNumber(userLoginMethod.slice(3));
  };

  const navigateToConnectedAccounts = (
    data: ConnectedProfile[],
    providerMeta: string
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MultipleAccountBlocker,
      eventName: 'Appeared',
      properties: {
        device_id: AnalyticsManager.deviceKey,
      },
    });
    navigation.navigate('MultipleAccBlocker', {
      data: data,
      providerMeta,
      onSelectUser,
    });
  };

  AnalyticsManager.startRecording();
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  // Pass `onSelectUser` when navigating
  useEffect(() => {
    const phoneNumber = route.params?.phoneNumber;
    const openAppleLogin = route.params?.openAppleLogin;
    const openGamilLogin = route.params?.openGamilLogin;
    if (phoneNumber) {
      setNumber(phoneNumber);
      formRef.current?.saveNumber(number.slice(3));
    } else if (openAppleLogin) {
      //
    } else if (openGamilLogin) {
      //
    }
  }, [number, route.params]);

  return (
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
            number={number}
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
  );
};

export default PhoneNumberScreen;
