import { Platform } from 'react-native';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';

import { signIn } from '@api';
import { getDeviceKey } from '@utils';

const signInToServer = async (userDetails: FirebaseAuthTypes.User) => {
  if (!userDetails) {
    throw new Error('The argument `userDetails` is null or undefined');
  }

  const deviceKey = await getDeviceKey();

  // Obtain user's ID token.
  const idToken = await userDetails.getIdToken();

  const { authToken, isOnboardingComplete, userId } = await signIn({
    deviceKey,
    idToken,
    platform: Platform.OS,
    firebaseId: userDetails.uid,
    phoneNumber: userDetails.phoneNumber,
  });

  return { authToken, isOnboardingComplete, userId };
};

export default signInToServer;
