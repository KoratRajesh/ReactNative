import { useState } from 'react';
import { Image } from 'react-native';

import { BaseButton } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

const AppleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const signInUserWithApple = async () => {
    try {
      setIsLoading(true);
      await signInWithApple();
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
