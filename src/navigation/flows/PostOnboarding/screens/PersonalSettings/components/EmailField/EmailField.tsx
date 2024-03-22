import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { GoogleSignin, User } from '@react-native-google-signin/google-signin';

const EmailField = () => {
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
  const { data: altEmail = '' } = useUserDetailsQuery({
    select: (data) => data.altEmail,
  });

  const hasEmail = !altEmail;

  return (
    <View style={styles.wrapper}>
      <Show
        when={!!hasEmail}
        fallback={
          <>
            <StyledText style={styles.altEmail}>Connected Email</StyledText>
            <View style={styles.existingEmailWrapper}>
              <StyledText>{altEmail}</StyledText>
              <TextButton
                icon={<ArrowIcon color={colors.steelBlue} />}
                label="Edit"
              />
            </View>
          </>
        }
      >
        <>
          <StyledText style={styles.altEmail} variant="b1-m">
            Alternate login method
          </StyledText>
          <Pressable style={styles.emailWrapper} onPress={onGooglePress}>
            <FastImage
              source={require('@images/common/mail.webp')}
              style={styles.mail}
            />
            <StyledText style={{ flex: 1 }}>
              Connect your gmail account
            </StyledText>
            <ArrowIcon color={colors.steelBlue} />
          </Pressable>
        </>
      </Show>
    </View>
  );
};

export default EmailField;
