import { BaseButton, StyledText } from '@components';
import { GoogleSignin, User } from '@react-native-google-signin/google-signin';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const MailNotificationPromptSheet = () => {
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
      <StyledText style={styles.text} variant="h3">
        Get match and chat notifications on your email instead?
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/email-security/mail-prompt.webp')}
        style={styles.image}
      />
      <StyledText style={styles.text}>
        Don’t keep ‘em waiting, be prompt and flaunt your green flags 😍
      </StyledText>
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

export default MailNotificationPromptSheet;
