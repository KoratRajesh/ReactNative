import firebaseAuth from '@react-native-firebase/auth';
import { appleAuth } from '@invertase/react-native-apple-authentication';

const signInWithApple = async () => {
  // Start the sign-in request.
  const appleAuthRequestResponse = await appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
  });

  // Ensure Apple returned a user identityToken.
  if (!appleAuthRequestResponse.identityToken) {
    throw new Error('Apple Sign-In: No identity token returned.');
  }

  // Create a Firebase credential from the response.
  const { identityToken, nonce } = appleAuthRequestResponse;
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

export { signInWithApple };
