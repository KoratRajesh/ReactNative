import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { InitDataPublic } from '@types';
// import Constants from 'expo-constants';

// const GSIGN_IN_WEB_CLIENT_ID: string =
//   Constants.expoConfig?.extra?.gSignInWebClientId;

const signInFirebaseWithGoogle = async () => {
  const serializedKeys =
    primitiveStorage.getString(MetaInfoStorageKeys.PublicKeys) || '';
  const parsedKeys: InitDataPublic = JSON.parse(serializedKeys);
  GoogleSignin.configure({
    webClientId: parsedKeys.credentials.gSignInWebClientId.prod,
  });
  // Check if your device supports Google Play.
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  // Get the users ID token.
  const { idToken } = await GoogleSignin.signIn();

  // Create a Google credential with the token.
  const googleCredential = auth.GoogleAuthProvider.credential(idToken);

  // Sign-in the user with the credential.
  const userCredential = await auth().signInWithCredential(googleCredential);

  return userCredential.user;
};

export default signInFirebaseWithGoogle;
