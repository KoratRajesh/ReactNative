import { ConnectedProfile } from '@api/v1/auth/types';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';

export type Props = {
  navigateToConnectedAccounts: (
    data: ConnectedProfile[],
    providerMeta: string
  ) => void;
};

export type AppleUserDetails = {
  appleIdToken: string;
  firebaseUser: FirebaseAuthTypes.User;
};
