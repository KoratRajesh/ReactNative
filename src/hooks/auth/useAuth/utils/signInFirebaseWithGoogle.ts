import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';
// import Constants from 'expo-constants';

// const GSIGN_IN_WEB_CLIENT_ID: string =
//   Constants.expoConfig?.extra?.gSignInWebClientId;

const gSignInWebClientId =
  '748286713278-8eudsui7fjihndprg1tf7d0p3bga4rm8.apps.googleusercontent.com';

GoogleSignin.configure({ webClientId: gSignInWebClientId });

const signInFirebaseWithGoogle = async () => {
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
