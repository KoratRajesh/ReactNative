import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { BaseButton, StyledText } from '@components';
import { useAuth, useSendOtpMutation } from '@hooks';
import { useEffect, useState } from 'react';

import { Logger } from '@utils';
import type { Props } from './types';
import { View } from 'react-native';
import styles from './styles';

const ResendOTPField = ({ countryCode, phoneNumber, isFirebase }: Props) => {
  const [countdown, setCountdown] = useState(0);

  const { mutateAsync } = useSendOtpMutation({});
  const [attempt, setAttempt] = useState(1);
  const sendFirebaseOtp = useAuth((auth) => auth.sendOtpForNumber);

  const [resent, setResent] = useState(false);
  useEffect(() => {
    setCountdown(60);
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
      setCountdown(60);
      setResent(true);
      const interval = setInterval(() => {
        setCountdown((currentCount) => {
          const updatedCount = currentCount - 1;
          if (updatedCount === 0) {
            clearInterval(interval);
            setResent(false);
          }
          return updatedCount;
        });
      }, 1000);
      if (countryCode === '+91') {
        if (!isFirebase) {
          await mutateAsync({ phoneNumber: '+91' + phoneNumber, attempt });
          setAttempt((prev) => {
            return prev + 1;
          });
        } else {
          await sendFirebaseOtp({
            countryCode,
            number: phoneNumber,
            isResendAttempt: true,
          });
        }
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
        {!resent ? `Didn’t receive a code?` : `Code Resent`}{' '}
      </StyledText>
      <BaseButton
        isDisabled={countdown > 0}
        label={countdown > 0 ? `Resend (${countdown}s)` : `Resend`}
        size="xs"
        onPress={resendOTP}
      />
    </View>
  );
};

export default ResendOTPField;
