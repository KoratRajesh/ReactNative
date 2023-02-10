import { FirebaseAuthTypes } from '@react-native-firebase/auth';

declare const signInFirebaseWithApple: () => Promise<FirebaseAuthTypes.User>;

export default signInFirebaseWithApple;
