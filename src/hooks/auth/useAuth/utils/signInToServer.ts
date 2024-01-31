import { Platform } from 'react-native';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';

import { signIn } from '@api';
import { getDeviceKey } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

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

  const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
    await signIn({
      deviceKey,
      idToken,
      platform: Platform.OS,
      firebaseId: userDetails.uid,
      phoneNumber: userDetails.phoneNumber,
      appleIdToken: appleIdToken,
    });

  return { authToken, isOnboardingComplete, userId, isWhitelistedUser };
};

export default signInToServer;
