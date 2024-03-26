import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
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
import { useRef } from 'react';
import { EmailSuccessSheet } from '@navigation/flows/PostOnboarding/components';

const EmailField = () => {
  const successSheetRef = useRef<BottomSheetRef>(null);
  const { mutate, isLoading } = useSaveAltEmailMutation({
    onError: () => {
      GoogleSignin.signOut();
    },
    onSuccess: () => {
      GoogleSignin.signOut();
      successSheetRef.current?.present();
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
    }
  };
  const { data: altEmail = '' } = useUserDetailsQuery({
    select: (data) => data.altEmail,
  });

  const hasEmail = !altEmail;

  return (
    <>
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
        <Modal transparent animationType="fade" visible={isLoading}>
          <LoadingModal />
        </Modal>
      </View>
      <BottomSheet ref={successSheetRef}>
        <EmailSuccessSheet />
      </BottomSheet>
    </>
  );
};

export default EmailField;
