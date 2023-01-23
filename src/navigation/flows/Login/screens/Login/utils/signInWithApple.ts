import firebaseAuth from '@react-native-firebase/auth';
// TODO: Exclude this dependency from Android builds.
import * as AppleAuthentication from 'expo-apple-authentication';

const signInWithApple = async () => {
  // Start the sign-in request.
  const { identityToken, state } = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });

  let nonce;
  if (state) {
    nonce = state;
  }

  // Create a Firebase credential from the response.
  const appleCredential = firebaseAuth.AppleAuthProvider.credential(
    identityToken,
    nonce
  );

  // Sign the user in with the credential.
  const userCredential = await firebaseAuth().signInWithCredential(
    appleCredential
  );

  return userCredential.user;
};

export default signInWithApple;
