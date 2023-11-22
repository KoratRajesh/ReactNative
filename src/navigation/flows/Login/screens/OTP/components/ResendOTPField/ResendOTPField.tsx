import { useEffect, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MiniButton, Show, StyledText } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const ResendOTPField = ({ countryCode, phoneNumber }: Props) => {
  const [countdown, setCountdown] = useState(0);
  const sendOtp = useAuth((auth) => auth.sendCustomOtp);

  const sendFirebaseOtp = useAuth((auth) => auth.sendOtpForNumber);

  useEffect(() => {
    setCountdown(30);
    const interval = setInterval(() => {
      setCountdown((currentCount) => {
        const updatedCount = currentCount - 1;
        if (updatedCount === 0) {
          clearInterval(interval);
        }
        return updatedCount;
      });
    }, 1000);
  }, []);

  const resendOTP = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    AnalyticsManager.logEvent({
      eventType: EventEnum.OTPScreen,
      eventName: 'Resend Code Button',
    });
    try {
      setCountdown(30);
      const interval = setInterval(() => {
        setCountdown((currentCount) => {
          const updatedCount = currentCount - 1;
          if (updatedCount === 0) {
            clearInterval(interval);
          }
          return updatedCount;
        });
      }, 1000);
      if (countryCode === '+91') {
        await sendOtp('91' + phoneNumber, true);
      } else {
        await sendFirebaseOtp({
          countryCode,
          number: phoneNumber,
          isResendAttempt: true,
        });
      }
    } catch (error) {
      Logger.error({
        error: new Error(
          `Failed to re-send OTP to number ${countryCode}-${phoneNumber}`
        ),
      });
    }
  };

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.resendText} variant="b2-m">
        Didn’t receive a code?{' '}
        {countdown !== 0 ? `Resend in ${countdown}s` : ''}
      </StyledText>
      <Show when={countdown === 0}>
        <MiniButton label="Resend" onPress={resendOTP} />
      </Show>
    </View>
  );
};

export default ResendOTPField;
