import { useState } from 'react';
import { ActivityIndicator, Image, Pressable } from 'react-native';

import { InnerShadowView, Show } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import { innerShadows } from '@foundation';

import styles from './styles';

const GSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);
  const signInUserWithGoogle = async () => {
    try {
      setIsLoading(true);
      await signInWithGoogle();
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with Google', { cause: error }),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Pressable onPress={signInUserWithGoogle}>
      <InnerShadowView shadowOffset={innerShadows['xs']} style={styles.wrapper}>
        <Show fallback={<ActivityIndicator />} when={!isLoading}>
          <Image
            source={require('@images/phone-number-screen/google-logo.webp')}
            style={styles.icon}
          />
        </Show>
      </InnerShadowView>
    </Pressable>
  );
};

export default GSignInButton;
