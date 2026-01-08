import * as Application from 'expo-application';

import { authorizeUser, nonLoggedInFacebookEvent, signIn } from '@api';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';
import { StorageKeys, primitiveStorage } from '@storage';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { QueryKeyGenerator, getDeviceKey } from '@utils';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { AdjustAttribution } from 'react-native-adjust';

interface WelcomeData {
  countryCode: string;
  providerMeta?: unknown;
  providerMethod?: string;
  isFirstAppInstall: boolean;
  onboardingFlowInit?: string;
  adjustInstallAttribution?: AdjustAttribution;
}

const signInToServer = async (
  userDetails: FirebaseAuthTypes.User,
  appleIdToken?: string
) => {
  if (!userDetails) {
    throw new Error('The argument `userDetails` is null or undefined');
  }

  const { deviceKey } = await getDeviceKey();

  // Obtain user's ID token.
  const idToken = await userDetails.getIdToken();

  AnalyticsManager.logEvent({
    eventType: EventEnum.Login,
    eventName: 'BE Login Initiated',
  });
  AnalyticsManager.sendAppEventToAdjust(AdjustEventTokenEnum.LoginInitiated);

  // Get attribution and onboardingFlowInit from welcomeData query cache
  const welcomeData = queryClient.getQueryData<WelcomeData>(
    QueryKeyGenerator.CountryCode()
  );

  const {
    authToken,
    authTokenExpiresIn,
    refreshToken,
    userId,
    isNewUserCreated,
  } = await authorizeUser({
    deviceKey,
    idToken,
    platform: Platform.OS,
    firebaseId: userDetails.uid,
    phoneNumber: userDetails.phoneNumber,
    appleIdToken: appleIdToken,
    appVersion:
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    attribution: welcomeData?.adjustInstallAttribution,
    onboardingFlowInit: welcomeData?.onboardingFlowInit,
  });

  if (isNewUserCreated) {
    AnalyticsManager.sendAppEventToAdjust(AdjustEventTokenEnum.NewUserCreated);
    AnalyticsManager.registerAdsEvent('new_user_created');
    nonLoggedInFacebookEvent({
      eventName: 'New User Created',
    });
  } else {
    AnalyticsManager.sendAppEventToAdjust(AdjustEventTokenEnum.OldUserLoggedIn);
    AnalyticsManager.registerAdsEvent('old_user_logged_in');
    nonLoggedInFacebookEvent({
      eventName: 'Old User Logged In',
    });
  }
  primitiveStorage.set(StorageKeys.AuthToken, authToken);
  primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
  primitiveStorage.set(
    StorageKeys.AuthTokenExpiryTime,
    Date.now() + 1000 * authTokenExpiresIn
  );
  const { isOnboardingComplete, isWhitelistedUser } = await signIn({
    authToken,
  });
  return {
    authToken,
    isOnboardingComplete,
    userId,
    isWhitelistedUser,
    authTokenExpiresIn,
    refreshToken,
    isNewUserCreated,
  };
};

export default signInToServer;
