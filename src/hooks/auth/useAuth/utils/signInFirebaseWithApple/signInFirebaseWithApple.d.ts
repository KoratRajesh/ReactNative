import { FirebaseAuthTypes } from '@react-native-firebase/auth';

declare const signInFirebaseWithApple: () => Promise<{
  appleIdToken: string;
  firebaseUser: FirebaseAuthTypes.User;
}>;

export default signInFirebaseWithApple;
