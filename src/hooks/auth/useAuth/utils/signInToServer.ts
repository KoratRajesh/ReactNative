import * as Application from 'expo-application';

import { AnalyticsManager, EventEnum } from '@managers';
import { StorageKeys, primitiveStorage } from '@storage';
import { authorizeUser, signIn } from '@api';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import Constants from 'expo-constants';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { Platform } from 'react-native';
import { getDeviceKey } from '@utils';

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

  const { authToken, authTokenExpiresIn, refreshToken, userId } =
    await authorizeUser({
      deviceKey,
      idToken,
      platform: Platform.OS,
      firebaseId: userDetails.uid,
      phoneNumber: userDetails.phoneNumber,
      appleIdToken: appleIdToken,
      appVersion:
        (Application.nativeApplicationVersion ?? '') +
        Constants.expoConfig?.extra?.otaVersion,
    });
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
  };
};

export default signInToServer;
