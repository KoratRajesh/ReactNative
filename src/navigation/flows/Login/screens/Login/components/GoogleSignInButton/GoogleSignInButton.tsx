import { useState } from 'react';
import { Image } from 'react-native';

import { BaseButton } from '@components';

import { useAuth, useUpdateUserOnboardedStatus } from '@hooks';

import { signInWithGoogle } from '../../utils';
import { Logger } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

const GoogleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInUser = useAuth((auth) => auth.signIn);
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();

  const signInUserWithGoogle = async () => {
    try {
      setIsLoading(true);
      const userData = await signInWithGoogle();

      const { isOnboardingComplete } = await signInUser(userData);
      updateOnboardingStatus(isOnboardingComplete);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with Google', { cause: error }),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BaseButton
      backgroundColor={colors.white}
      disabledBackgroundColor={colors.white}
      isLoading={isLoading}
      label="Sign in with Google"
      pressedBackgroundColor={colors.white}
      icon={
        <Image
          source={require('@images/login-screen/google-logo.webp')}
          style={styles.logo}
        />
      }
      onPress={signInUserWithGoogle}
    />
  );
};

export default GoogleSignInButton;
