import { useState } from 'react';
import { ActivityIndicator, Image, Pressable } from 'react-native';

import { Show } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';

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
    <Pressable style={styles.wrapper} onPress={signInUserWithApple}>
      <Show fallback={<ActivityIndicator />} when={!isLoading}>
        <Image
          source={require('@images/phone-number-screen/apple-logo.webp')}
          style={styles.icon}
        />
      </Show>
    </Pressable>
  );
};

export default AppleSignInButton;
