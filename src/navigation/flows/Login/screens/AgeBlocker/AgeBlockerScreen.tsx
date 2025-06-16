import { Keyboard, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useEffect, useMemo, useRef, useState } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  InfoIcon,
  LinkText,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';
import { BlockerEmailSheet } from './components';
import { usePreAuthSaveEmailMutation } from '@hooks';

const UnderageBlocker = ({ navigation, route }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const [email, setEmail] = useState('');
  const [isEmailSaved, setIsEmailSaved] = useState(false);
  const [emailText, setEmailText] = useState(
    'Share your email ID with us and we will send you a birthday wish and welcome you back on'
  );
  const { mutate: saveEmailInServer } = usePreAuthSaveEmailMutation({
    onMutate: () => {
      setEmailText('Thanks for sharing your email');
      return true;
    },
    onSuccess: () => {
      setEmailText(
        'Thank you for sharing your email, we will send you a birthday wish and welcome you back on'
      );
      setIsEmailSaved(true);
    },
  });

  const eighteenthBirthday = useMemo(() => {
    const birthDate = new Date(route.params.dobTs ?? Date.now());
    const futureDate = new Date(birthDate);
    futureDate.setFullYear(birthDate.getFullYear() + 18);

    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = futureDate.getFullYear();

    return `${day}/${month}/${year}`;
  }, [route.params.dobTs]);

  const ageBlocker =
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/underage-blocker.webp';
  const onFocus = () => {
    Keyboard.dismiss();
    bottomSheetRef.current?.present();
  };
  const onSaveEmail = (email: string) => {
    setEmail(email);
    saveEmailInServer({
      encrypted_email: email,
      encrypted_user_id: route.params.userId.toString(),
    });
    bottomSheetRef.current?.dismiss();
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Login Appeared blocker',
    });
    if (route.params.email) {
      console.log('route.params.email', route.params.email);
      // send email to server
      saveEmailInServer({
        encrypted_email: route.params.email,
        encrypted_user_id: route.params.userId.toString(),
      });
    }
  }, [route.params.email, route.params.userId, saveEmailInServer]);
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={styles.wrapper}>
          <View style={styles.cardWrapper}>
            <FastImage
              resizeMode="contain"
              source={{ uri: ageBlocker }}
              style={styles.gif}
            />
            <View style={{ gap: 12, alignItems: 'center' }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                Looks like you are under 18
              </StyledText>
              <View style={{ gap: 12 }}>
                <StyledText style={styles.helperText}>
                  {`Regulations don't allow dating for users who are under 18.`}
                </StyledText>
                <StyledText style={styles.helperText}>
                  {route.params.email
                    ? 'We’ll send you a birthday wish and welcome you back on'
                    : emailText}{' '}
                  <StyledText style={{ color: colors.primary.yaleBlue }}>
                    {eighteenthBirthday}! 🫶
                  </StyledText>
                </StyledText>
              </View>
              <Show when={!route.params.email && !isEmailSaved}>
                <Pressable style={styles.input} onPress={onFocus}>
                  <StyledText
                    style={
                      email.length > 0
                        ? styles.inputText
                        : styles.inputPlaceholder
                    }
                  >
                    {email.length > 0 ? email : 'Add your email ID'}
                  </StyledText>
                </Pressable>
              </Show>
            </View>
            <LinkText
              style={styles.tncText}
              url={'https://terms-of-use.schmooze.tech/'}
              variant="b1-m"
            >
              Terms of Use
            </LinkText>
          </View>
        </View>
        <View style={styles.extraInfo}>
          <View>
            <InfoIcon color={colors.typography.onyx} size={12} />
          </View>
          <View>
            <StyledText variant="c1-m">
              If you are over 18 and your date of birth needs to be corrected,
              please email{' '}
              <LinkText
                style={styles.email}
                url="mailto:support@schmoozedating.com"
                variant="c1-m"
              >
                support@schmoozedating.com
              </LinkText>
            </StyledText>
          </View>
        </View>
        <BottomSheet ref={bottomSheetRef}>
          <BlockerEmailSheet email={email} onSave={onSaveEmail} />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UnderageBlocker;
