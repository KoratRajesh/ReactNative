import { useState } from 'react';
import { Image } from 'react-native';

import { BaseButton } from '@components';

import { useAuth } from '@hooks';

import { signInWithGoogle } from '../../utils';

import styles from './styles';
import { colors } from '@foundation';

const GoogleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInUser = useAuth((auth) => auth.signIn);
  const signInUserWithGoogle = async () => {
    try {
      setIsLoading(true);
      const userData = await signInWithGoogle();
      await signInUser(userData);
    } catch (error) {
      // TODO: Integrate error logging service.
      console.error('Failed to sign in with Google', error);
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

export { GoogleSignInButton };
