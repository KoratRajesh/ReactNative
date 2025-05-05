import * as Haptics from 'expo-haptics';
import {
  ArrowIcon,
  LoadingModal,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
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
import { useCallback } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const EmailField = () => {
  const { data: emailNotificationMeta } = useUserDetailsQuery({
    select: (data) => data.emailNotificationMeta,
  });
  const altEmail = emailNotificationMeta?.altEmail ?? '';

  const client = useQueryClient();

  const onMutationSuccess = useCallback(
    ({ alt_email }: { alt_email: string }) => {
      GoogleSignin.signOut();
      showSuccess();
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
    },
    [client]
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
  const showSuccess = () => {
    Toast.show({
      type: 'successToast',
      text1: 'Your email is successfully connected!',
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

  const onGooglePress = async (flow: 'edit' | 'connect') => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: flow === 'connect' ? 'Connect your Gmail' : 'Edit Email',
    });
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      if (altEmail === userInfo.user.email) {
        onMutationSuccess({ alt_email: userInfo.user.email });
        return;
      }
      mutate({
        payload: {
          alt_email: userInfo.user.email,
          flow: 'SECURE_ACCOUNT',
          is_notification_on: emailNotificationMeta?.isNotificationOn ?? false,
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

  const hasEmail = !altEmail;
  const emailFallback = (
    <View style={{ gap: 4 }}>
      <StyledText style={styles.altEmail} variant="b2-m">
        Connected Email
      </StyledText>
      <View style={styles.existingEmailWrapper}>
        <StyledText
          numberOfLines={1}
          style={{ maxWidth: Dimensions.get('screen').width * 0.65 }}
        >
          {altEmail}
        </StyledText>
        <TextButton
          label="Edit"
          size="md"
          icon={
            <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          }
          onPress={() => onGooglePress('edit')}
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
              Secure your account
            </StyledText>
            <Pressable
              style={styles.emailWrapper}
              onPress={() => onGooglePress('connect')}
            >
              <FastImage
                source={require('@images/common/mail.webp')}
                style={styles.mail}
              />
              <StyledText
                style={{ flex: 1, color: colors.typography.onyx }}
                variant="b2-m"
              >
                Connect your gmail account
              </StyledText>
              <ArrowIcon color={colors.primary.yaleBlue} />
            </Pressable>
          </View>
        </Show>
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

export default EmailField;
