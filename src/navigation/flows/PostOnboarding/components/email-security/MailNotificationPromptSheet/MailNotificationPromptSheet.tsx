import { Modal, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import * as Haptics from 'expo-haptics';

import { BaseButton, LoadingModal, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { useSaveAltEmailMutation, useUserDetailsQuery } from '@hooks';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { Props } from './types';
import Toast from 'react-native-toast-message';
import { useCallback } from 'react';

const MailNotificationPromptSheet = ({ onSuccess }: Props) => {
  const client = useQueryClient();
  const { data: emailNotificationMeta } = useUserDetailsQuery({
    select: (data) => data.emailNotificationMeta,
  });

  const onMutationSuccess = useCallback(
    ({ alt_email }: { alt_email: string }) => {
      GoogleSignin.signOut();
      client.setQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            altEmail: alt_email,
          };
        }
      );
      onSuccess();
    },
    [client, onSuccess]
  );
  const throwError = () => {
    Toast.show({
      type: 'customToast',
      props: {
        imageSource: require('@images/profile-verification-screen/warning.webp'),
      },
      text1: 'Failed to verify your gmail address. Please try again',
    });
  };
  const { mutate, isLoading } = useSaveAltEmailMutation({
    onError: () => {
      GoogleSignin.signOut();
      throwError();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    onSuccess: (_, { alt_email }) => {
      onMutationSuccess({ alt_email });
    },
  });

  const onGooglePress = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      if (emailNotificationMeta?.altEmail === userInfo.user.email) {
        onMutationSuccess({ alt_email: userInfo.user.email });
        return;
      }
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
  return (
    <>
      <View style={styles.wrapper}>
        <StyledText style={styles.header} variant="h3">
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
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </>
  );
};

export default MailNotificationPromptSheet;
