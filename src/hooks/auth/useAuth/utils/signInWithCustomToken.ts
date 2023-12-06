import auth from '@react-native-firebase/auth';

const signInWithCustomToken = async (token: string) => {
  const authCredential = await auth().signInWithCustomToken(token);
  return authCredential.user;
};

export default signInWithCustomToken;
