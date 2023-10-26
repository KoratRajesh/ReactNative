import { ScrollView, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { ScreenFrame, StyledText } from '@components';
import { AppleSignInButton, Form, GSignInButton } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const HEADER_GRADIENT = ['#0D476E', '#042337'];

const PhoneNumberScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const headerStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const navigateToOTPScreen = (phoneNumber: string) => {
    navigation.navigate('OTP', { phoneNumber });
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Phone Number Entered',
    });
  };

  AnalyticsManager.startRecording();

  return (
    <ScreenFrame screenName="Phone number screen">
      <LinearGradient
        colors={HEADER_GRADIENT}
        style={[styles.header, headerStyle]}
      >
        <FastImage
          // resizeMode="repeat"
          source={require('@images/common/doodle-white.webp')}
          style={styles.headerDoodle}
        />
        <FastImage
          source={require('@images/phone-number-screen/doge.webp')}
          style={styles.doge}
        />
        <View>
          <StyledText style={styles.title} variant="h-ultra">
            swipe memes,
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
        <Form onSubmit={navigateToOTPScreen} />

        <View style={styles.dividerWrapper}>
          <View style={styles.dividerLine} />
          <StyledText style={styles.dividerText} variant="b2-m">
            Or continue with
          </StyledText>
          <View style={styles.dividerLine} />
        </View>
        <View style={styles.socialButtonsWrapper}>
          <GSignInButton />
          <AppleSignInButton />
        </View>
      </ScrollView>
    </ScreenFrame>
  );
};

export default PhoneNumberScreen;
