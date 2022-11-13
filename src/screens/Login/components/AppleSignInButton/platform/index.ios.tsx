import { useState } from 'react';
import { Image } from 'react-native';

import { BaseButton } from '@components';

import { useAuth } from '@hooks';

import { signInWithApple } from '../../../utils';

import styles from '../styles';
import { colors } from '@foundation';

const AppleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInUser = useAuth((auth) => auth.signIn);
  const signInUserWithApple = async () => {
    try {
      setIsLoading(true);
      const userData = await signInWithApple();
      await signInUser(userData);
    } catch (error) {
      // TODO: Integrate error logging service.
      console.error('Failed to sign in with Apple', error);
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

export { AppleSignInButton };
