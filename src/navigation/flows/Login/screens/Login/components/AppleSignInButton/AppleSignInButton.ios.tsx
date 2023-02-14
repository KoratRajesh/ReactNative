import { useState } from 'react';
import { Image } from 'react-native';
import { BaseButton } from '@schmoozedating/oasis';
import { colors } from '@schmoozedating/oasis/foundation';

import { useAuth, useUpdateUserOnboardedStatus } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';

const AppleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();

  const signInUserWithApple = async () => {
    try {
      setIsLoading(true);
      const { isOnboardingComplete } = await signInWithApple();
      updateOnboardingStatus(isOnboardingComplete);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with Apple', { cause: error }),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BaseButton
      backgroundColor={colors.black}
      contentColor={colors.pompeiiGrey}
      disabledBackgroundColor={colors.black}
      isLoading={isLoading}
      label="Sign in with Apple"
      pressedBackgroundColor={colors.black}
      icon={
        <Image
          source={require('@images/login-screen/apple-logo.webp')}
          style={styles.logo}
        />
      }
      onPress={signInUserWithApple}
    />
  );
};

export default AppleSignInButton;
