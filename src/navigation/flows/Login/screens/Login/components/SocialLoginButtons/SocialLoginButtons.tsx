import { View } from 'react-native';

import AppleSignInButton from '../AppleSignInButton';
import GoogleSignInButton from '../GoogleSignInButton';

import styles from './styles';

const SocialLoginButtons = () => {
  return (
    <View style={styles.wrapper}>
      <AppleSignInButton />
      <GoogleSignInButton />
    </View>
  );
};

export default SocialLoginButtons;
