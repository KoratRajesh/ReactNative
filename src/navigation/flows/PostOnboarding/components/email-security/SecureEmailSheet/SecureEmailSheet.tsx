import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { GoogleSignin, User } from '@react-native-google-signin/google-signin';
import { BaseButton, StyledText } from '@components';

import styles from './styles';

const SecureEmailSheet = () => {
  const onGooglePress = () => {
    console.log('Google Pressed');
    GoogleSignin.signIn()
      .then((user: User) => {
        console.log(user.user);
        setTimeout(() => {
          GoogleSignin.signOut();
        }, 1000);
      })
      .catch((err) => console.log({ err }));
  };
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/email-security/mail-attachment.webp')}
        style={styles.image}
      />
      <View style={styles.textWrapper}>
        <StyledText style={styles.title} variant="h3">
          Secure your account
        </StyledText>
        <StyledText style={styles.description}>
          Connect your email address to recover and access your Schmooze account
          if you get locked out.
        </StyledText>
      </View>
      <BaseButton
        label="Continue with Google"
        icon={
          <FastImage
            source={require('@images/common/google.webp')}
            style={styles.google}
          />
        }
        onPress={onGooglePress}
      />
    </View>
  );
};

export default SecureEmailSheet;
