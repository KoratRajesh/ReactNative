import { useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';

import { Image } from 'expo-image';

import { Show } from '@components';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { keychainStorage, StorageKeys } from '@storage';
import Toast from 'react-native-toast-message';

const AppleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const signInUserWithApple = async () => {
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
      eventName: 'Apple Login Button',
    });
    try {
      setIsLoading(true);
      await signInWithApple();
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
      });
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
