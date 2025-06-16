import { useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';

import FastImage from '@d11/react-native-fast-image';

import { InnerShadowView, Show } from '@components';

import { useAuth, useFetchConnectedAccounts } from '@hooks';
import { signInFirebaseWithApple } from '@hooks/auth/useAuth/utils';

import remoteConfig from '@react-native-firebase/remote-config';

import { Logger } from '@utils';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { AppleUserDetails, Props } from './types';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { PhoneNumberNavProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { innerShadows } from '@foundation';

const AppleSignInButton = ({ navigateToConnectedAccounts }: Props) => {
  const [userInfo, setUserInfo] = useState<AppleUserDetails | null>(null);
  const navigation = useNavigation<PhoneNumberNavProp>();
  const { mutateAsync: fetchConnectedAccounts } = useFetchConnectedAccounts({
    onMutate: () => setIsLoading(true),
    onSuccess: (data) => {
      const hasUnderageDetails = !!data.oldUnderageAccountDetails;
      if (
        hasUnderageDetails &&
        data.oldUnderageAccountDetails.isOldUnderageAccount
      ) {
        navigation.navigate('UnderAgeBlocker', {
          dobTs: data.oldUnderageAccountDetails.previousDataTs,
          userId: data.oldUnderageAccountDetails.oldUserId,
        });
        return;
      }
      if (data.profiles.length > 0) {
        setIsLoading(false);
        GoogleSignin.signOut();
        navigateToConnectedAccounts(data.profiles, 'via Apple ID');
      } else {
        if (!userInfo) return;
        signInUserWithApple(userInfo);
      }
    },
  });
  const [isLoading, setIsLoading] = useState(false);
  const checkForConnectedAccounts = async () => {
    const userDetails = await signInFirebaseWithApple();
    if (!userDetails) return;
    setUserInfo(userDetails);
    const { firebaseUser, appleIdToken } = userDetails;
    const idToken = await firebaseUser.getIdToken();
    const isBlockerFlowEnabled = remoteConfig().getBoolean(
      'is_connected_account_blocker_enabled'
    );
    if (isBlockerFlowEnabled) {
      await fetchConnectedAccounts({
        provider_meta: idToken,
        is_apple_login: true,
        apple_id_token: appleIdToken,
      });
    } else {
      signInUserWithApple(userDetails);
    }
  };

  const signInWithApple = useAuth((auth) => auth.signInWithApple);

  const signInUserWithApple = async (localInfo: AppleUserDetails) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Apple Login Button',
    });

    if (!localInfo) return;
    try {
      setIsLoading(true);
      await signInWithApple(localInfo);
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
      });
      Logger.error({
        error: new Error('Failed to sign in with Apple'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Pressable style={styles.wrapper} onPress={checkForConnectedAccounts}>
      <InnerShadowView shadowOffset={innerShadows['xs']} style={styles.wrapper}>
        <Show fallback={<ActivityIndicator />} when={!isLoading}>
          <FastImage
            source={require('@images/phone-number-screen/apple-logo.webp')}
            style={styles.icon}
          />
        </Show>
      </InnerShadowView>
    </Pressable>
  );
};

export default AppleSignInButton;
