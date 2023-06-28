import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Form } from './components';
import {
  BackWithShaftIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';

import { useCountryCodeQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const OTPScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const { data: countryCode = '' } = useCountryCodeQuery({
    notifyOnChangeProps: ['data'],
  });
  const phoneNumber = route.params.phoneNumber;
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.OTPScreen,
      eventName: 'Back Button',
    });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            showShadow
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <StyledText variant="h2">OTP verification</StyledText>
        </View>
        <View style={styles.contentWrapper}>
          <View style={styles.messageWrapper}>
            <StyledText variant="b1-m">
              We have sent a verification code to{' '}
            </StyledText>
            <StyledText variant="h4">
              {countryCode} {phoneNumber}
            </StyledText>
          </View>

          <Form countryCode={countryCode} phoneNumber={phoneNumber} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OTPScreen;
