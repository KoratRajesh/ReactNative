import { useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';

import { Image } from 'expo-image';

import { InnerShadowView, Show } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import { innerShadows } from '@foundation';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { keychainStorage, StorageKeys } from '@storage';
import Toast from 'react-native-toast-message';

const GSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);
  const signInUserWithGoogle = async () => {
    const isBlacklisted = await keychainStorage.getItemAsync(
      StorageKeys.IsBlacklisted
    );
    if (isBlacklisted) {
      Toast.show({
        type: 'warningToast',
        text1:
          'Due to suspicious activity, you have been disabled from using this app.',
      });
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Google Login Button',
    });
    try {
      setIsLoading(true);
      await signInWithGoogle();
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
        properties: {
          error: error.toString(),
        },
      });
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
