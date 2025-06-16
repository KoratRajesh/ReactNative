import { Modal, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import * as Haptics from 'expo-haptics';

import { BaseButton, LoadingModal, StyledText } from '@components';
import { useQueryClient } from '@providers';
import {
  useFetchInitData,
  useSaveAltEmailMutation,
  useUserDetailsQuery,
} from '@hooks';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { MutationSuccessCallbackProps, Props } from './types';
import Toast from 'react-native-toast-message';
import { useCallback, useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const MailNotificationPromptSheet = ({ mailPromptData, onSuccess }: Props) => {
  const client = useQueryClient();
  const { data: emailNotificationMeta } = useUserDetailsQuery({
    select: (data) => data.emailNotificationMeta,
  });

  const { data: hasSignedUpViaEmail = false } = useFetchInitData({
    select: (data) => data.hasSignedUpViaEmail,
  });

  const onMutationSuccess = useCallback(
    ({ alt_email, is_notification_on }: MutationSuccessCallbackProps) => {
      GoogleSignin.signOut();
      client.setQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            emailNotificationMeta: {
              altEmail: alt_email,
              isNotificationOn: is_notification_on,
            },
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
    onSuccess: (_, { payload: { alt_email, is_notification_on } }) => {
      onMutationSuccess({ alt_email: alt_email ?? '', is_notification_on });
    },
  });

  const onGooglePress = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EmailSecurity,
      eventName: 'Email notif-Continue with google',
    });
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      if (emailNotificationMeta?.altEmail === userInfo.user.email) {
        onMutationSuccess({
          alt_email: userInfo.user.email,
          is_notification_on: true,
        });
        return;
      }
      mutate({
        payload: {
          alt_email: userInfo.user.email,
          flow: 'EMAIL_NOTIFICATION',
          is_notification_on: true,
        },
      });
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('User cancelled the email flow');
        return;
      }
      throwError();
      return;
    }
  }, [emailNotificationMeta?.altEmail, mutate, onMutationSuccess]);

  const onAllowNotification = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EmailSecurity,
      eventName: 'Email notif-Allow notification',
    });
    mutate({
      payload: {
        flow: 'EMAIL_NOTIFICATION',
        is_notification_on: true,
      },
    });
  };

  const icon =
    mailPromptData.icon === 'google' ? (
      <FastImage
        source={require('@images/common/google.webp')}
        style={styles.google}
      />
    ) : undefined;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EmailSecurity,
      eventName: 'Email notif-Appeared',
    });
  }, []);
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
          icon={icon}
          label={mailPromptData.label}
          onPress={!hasSignedUpViaEmail ? onGooglePress : onAllowNotification}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </>
  );
};

export default MailNotificationPromptSheet;
