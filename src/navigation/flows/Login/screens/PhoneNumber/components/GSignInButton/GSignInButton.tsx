import { useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import remoteConfig from '@react-native-firebase/remote-config';
import FastImage from '@d11/react-native-fast-image';

import { InnerShadowView, Show } from '@components';

import { useAuth, useFetchConnectedAccounts } from '@hooks';

import { Logger } from '@utils';

import { innerShadows } from '@foundation';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { Props } from './types';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { signInFirebaseWithGoogle } from '@hooks/auth/useAuth/utils';
import { PhoneNumberNavProp } from '../../types';
import { useNavigation } from '@react-navigation/native';

const GSignInButton = ({ navigateToConnectedAccounts }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<FirebaseAuthTypes.User | null>(
    null
  );

  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);
  const navigation = useNavigation<PhoneNumberNavProp>();

  const { mutateAsync: fetchConnectedAccounts } = useFetchConnectedAccounts({
    onMutate: () => setIsLoading(true),
    onSuccess: async (data) => {
      const hasUnderageDetails = !!data.oldUnderageAccountDetails;
      if (
        hasUnderageDetails &&
        data.oldUnderageAccountDetails.isOldUnderageAccount &&
        userDetails?.email
      ) {
        console.log('hasUnderageDetails', userDetails.email);
        navigation.navigate('UnderAgeBlocker', {
          dobTs: data.oldUnderageAccountDetails.previousDataTs,
          email: userDetails.email,
          userId: data.oldUnderageAccountDetails.oldUserId,
        });
        return;
      }
      if (data.profiles.length > 0) {
        setIsLoading(false);
        navigateToConnectedAccounts(data.profiles, userDetails?.email ?? '');
      } else {
        if (!userDetails) return;
        signInUserWithGoogle(userDetails);
      }
    },
  });

  const checkForConnectedAccounts = async () => {
    const isBlockerFlowEnabled = remoteConfig().getBoolean(
      'is_connected_account_blocker_enabled'
    );
    const userInfo = await signInFirebaseWithGoogle();
    setUserDetails(userInfo);
    if (!userInfo || !userInfo.email) return;
    if (isBlockerFlowEnabled) {
      await fetchConnectedAccounts({
        provider_meta: userInfo.email,
        is_apple_login: false,
      });
    } else {
      setTimeout(() => {
        signInUserWithGoogle(userInfo);
      }, 100);
    }
  };

  const signInUserWithGoogle = async (localInfo: FirebaseAuthTypes.User) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Google Login Button',
    });
    try {
      setIsLoading(true);
      await signInWithGoogle(localInfo);
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
        properties: {
          error: error.toString(),
        },
      });
      Logger.error({
        error: new Error('Failed to sign in with Google'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Pressable onPress={checkForConnectedAccounts}>
      <InnerShadowView shadowOffset={innerShadows['xs']} style={styles.wrapper}>
        <Show fallback={<ActivityIndicator />} when={!isLoading}>
          <FastImage
            source={require('@images/phone-number-screen/google-logo.webp')}
            style={styles.icon}
          />
        </Show>
      </InnerShadowView>
    </Pressable>
  );
};

export default GSignInButton;
