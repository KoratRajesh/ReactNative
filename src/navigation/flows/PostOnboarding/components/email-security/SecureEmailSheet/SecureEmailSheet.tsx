import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { BaseButton, LoadingModal, StyledText } from '@components';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Modal, View } from 'react-native';
import { useCallback, useEffect } from 'react';
import { useSaveAltEmailMutation, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';
import { UserProfile } from '@types';
import styles from './styles';
import { useQueryClient } from '@providers';

const SecureEmailSheet = ({ onSuccess }: Props) => {
  const { data: emailNotificationMeta } = useUserDetailsQuery({
    select: (data) => data.emailNotificationMeta,
  });
  const client = useQueryClient();

  const onMutationSuccess = useCallback(
    ({ alt_email }: { alt_email: string }) => {
      GoogleSignin.signOut();
      client.setQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            emailNotificationMeta: {
              ...prev.emailNotificationMeta,
              altEmail: alt_email,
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
    onSuccess: (_, { payload: { alt_email } }) => {
      onMutationSuccess({ alt_email: alt_email ?? '' });
    },
  });

  const onGooglePress = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EmailSecurity,
      eventName: 'Secure Account-Continue with google',
    });
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      if (emailNotificationMeta?.altEmail === userInfo.user.email) {
        onMutationSuccess({ alt_email: userInfo.user.email });
        return;
      }
      mutate({
        payload: {
          alt_email: userInfo.user.email,
          is_notification_on: emailNotificationMeta?.isNotificationOn ?? false,
          flow: 'SECURE_ACCOUNT',
        },
      });
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return;
      }
      throwError();
      return;
    }
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EmailSecurity,
      eventName: 'Secure Account-Appeared',
    });
  }, []);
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default SecureEmailSheet;
