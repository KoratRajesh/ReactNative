import FastImage from '@d11/react-native-fast-image';
// import { useRealm } from '@realm/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, View } from 'react-native';

import {
  BaseButton,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  InfoIcon,
  LinkText,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import {
  useAppAssets,
  // useAuth,
  useUnderageSaveEmailPostLogin,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { FlowName } from '@api/v1/auth/types';
import { BlockerEmailSheet } from './components';
import styles from './styles';
import { Props } from './types';

const AgeBlocker = ({ navigation, route }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  // const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);

  const [emailText, setEmailText] = useState(
    'Share your email ID with us and we will send you a birthday wish and welcome you back on'
  );
  const [isEmailSaved, setIsEmailSaved] = useState(false);

  const { mutateAsync: saveEmailInServer } = useUnderageSaveEmailPostLogin({
    onSuccess: () => {
      setEmailText(
        'Thank you for sharing your email, we will send you a birthday wish and welcome you back on'
      );
      setIsEmailSaved(true);
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const { data: userData } = useUserDetailsQuery();
  const { userLoginMethod = '', flowName } = userData || {};
  const isAdUser =
    flowName === FlowName.EXPLORE_MODE || flowName === FlowName.LOW_EFFORT;

  // const realm = useRealm();
  const isUnderageFlowActive = route.params.isUnderageFlowActive;

  const isEmailMatch = useCallback((email: string) => {
    const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z|a-z]{2,}\b/gi;
    return emailRegex.test(email);
  }, []);

  const hasLoggedInViaEmail = useMemo(() => {
    return isEmailMatch(userLoginMethod);
  }, [isEmailMatch, userLoginMethod]);

  const onPressLogoutDelete = useCallback(async () => {
    setIsLoading(true);

    try {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UnderageFlow,
        eventName: 'pressed delete',
      });

      const emailToSave = hasLoggedInViaEmail
        ? userLoginMethod
        : email.length > 0
        ? email
        : '';

      const promises: Promise<void>[] = [];

      if (emailToSave.length > 0) {
        const promiseOne = saveEmailInServer({
          email: emailToSave,
        });
        promises.push(promiseOne);
      }
      // const promiseTwo = deleteAccountFromServer(`UNDERAGE_DELETE`, realm);
      // promises.push(promiseTwo);

      await Promise.all(promises);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [
    // deleteAccountFromServer,
    email,
    hasLoggedInViaEmail,
    // realm,
    saveEmailInServer,
    userLoginMethod,
  ]);
  const onPressContinue = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Continue button',
    });
    navigation.navigate('NotificationPermission', {
      showProgress: isAdUser ? true : false,
    });
  };

  const eighteenthBirthday = useMemo(() => {
    const birthDate = new Date(route.params.dobTs ?? Date.now());
    const futureDate = new Date(birthDate);
    futureDate.setFullYear(birthDate.getFullYear() + 18);

    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = futureDate.getFullYear();

    return `${day}/${month}/${year}`;
  }, [route.params.dobTs]);

  const { data: ageBlocker } = useAppAssets({
    select: (data) => data.other['underage-blocker'],
  });
  const onFocus = () => {
    console.log('onFocus');
    Keyboard.dismiss();
    bottomSheetRef.current?.present();
  };
  const onSaveEmail = (email: string) => {
    setEmail(email);
    bottomSheetRef.current?.dismiss();
  };

  useEffect(() => {
    if (hasLoggedInViaEmail) {
      saveEmailInServer({ email: userLoginMethod });
    }
  }, [hasLoggedInViaEmail, saveEmailInServer, userLoginMethod]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Appeared blocker',
    });
  }, []);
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
                <Show
                  when={!isUnderageFlowActive}
                  fallback={
                    <StyledText>
                      But we can still find you friends under 18
                    </StyledText>
                  }
                >
                  <StyledText style={styles.helperText}>
                    {hasLoggedInViaEmail
                      ? 'We’ll send you a birthday wish and welcome you back on'
                      : emailText}{' '}
                    <StyledText style={{ color: colors.primary.yaleBlue }}>
                      {eighteenthBirthday}! 🫶
                    </StyledText>
                  </StyledText>
                </Show>
              </View>
              <Show
                when={
                  !hasLoggedInViaEmail && !isUnderageFlowActive && !isEmailSaved
                }
              >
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
            <Show when={route.params.parent === 'age'}>
              <BaseButton
                isDisabled={isLoading}
                isLoading={isLoading}
                label={
                  isUnderageFlowActive
                    ? 'Find friends under 18'
                    : 'Sign out & delete'
                }
                onPress={
                  isUnderageFlowActive ? onPressContinue : onPressLogoutDelete
                }
              />
            </Show>
            <Show
              when={isUnderageFlowActive}
              fallback={
                <LinkText
                  style={styles.tncText}
                  url={'https://terms-of-use.schmooze.tech/'}
                  variant="b1-m"
                >
                  Terms of Use
                </LinkText>
              }
            >
              <View style={{ alignSelf: 'center' }}>
                <TextButton
                  iconPosition="left"
                  label={!isLoading ? 'Logout & delete' : 'Deleting...'}
                  icon={
                    isLoading ? (
                      <ActivityIndicator
                        color={colors.primary.yaleBlue}
                        size={'small'}
                      />
                    ) : null
                  }
                  onPress={onPressLogoutDelete}
                />
              </View>
            </Show>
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

export default AgeBlocker;
