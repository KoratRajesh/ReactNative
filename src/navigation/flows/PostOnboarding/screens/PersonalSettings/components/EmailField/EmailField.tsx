import * as Haptics from 'expo-haptics';
import {
  ArrowIcon,
  LoadingModal,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import { Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useSaveAltEmailMutation, useUserDetailsQuery } from '@hooks';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import Toast from 'react-native-toast-message';

const EmailField = () => {
  const throwError = () => {
    Toast.show({
      type: 'customToast',
      props: {
        imageSource: require('@images/profile-verification-screen/warning.webp'),
      },
      text1: 'Failed to verify your gmail address. Please try again',
    });
  };
  const showSuccess = () => {
    Toast.show({
      type: 'successToast',
      text1: 'Your email is successfully connected!',
    });
  };
  const client = useQueryClient();
  const { mutate, isLoading } = useSaveAltEmailMutation({
    onError: () => {
      GoogleSignin.signOut();
      throwError();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    onSuccess: (_, { alt_email }) => {
      GoogleSignin.signOut();
      showSuccess();
      client.setQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            altEmail: alt_email,
          };
        }
      );
    },
  });

  const onGooglePress = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      mutate({ alt_email: userInfo.user.email });
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('User cancelled the email flow');
        return;
      }
      throwError();
      return;
    }
  };
  const { data: altEmail = '' } = useUserDetailsQuery({
    select: (data) => data.altEmail,
  });

  const hasEmail = !altEmail;
  const emailFallback = (
    <View style={{ gap: 4 }}>
      <StyledText style={styles.altEmail}>Connected Email</StyledText>
      <View style={styles.existingEmailWrapper}>
        <StyledText>{altEmail}</StyledText>
        <TextButton
          icon={<ArrowIcon color={colors.steelBlue} />}
          label="Edit"
          onPress={onGooglePress}
        />
      </View>
    </View>
  );

  return (
    <>
      <View style={styles.wrapper}>
        <Show fallback={emailFallback} when={!!hasEmail}>
          <View style={{ gap: 12 }}>
            <StyledText style={styles.altEmail} variant="b1-m">
              Alternate login method
            </StyledText>
            <Pressable style={styles.emailWrapper} onPress={onGooglePress}>
              <FastImage
                source={require('@images/common/mail.webp')}
                style={styles.mail}
              />
              <StyledText
                style={{ flex: 1, color: colors.onyxBlue }}
                variant="b2-m"
              >
                Connect your gmail account
              </StyledText>
              <ArrowIcon color={colors.steelBlue} />
            </Pressable>
          </View>
        </Show>
      </View>
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </>
  );
};

export default EmailField;
