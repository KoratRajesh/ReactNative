import { ActivityIndicator, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Toast from 'react-native-toast-message';
import { useRealm } from '@realm/react';

import { useAppAssets, useAuth, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';
import {
  BaseButton,
  LinkText,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  TextInput,
} from '@components';

import styles from './styles';
import { Props } from './types';

const AgeBlocker = ({ navigation, route }: Props) => {
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const { data: userLoginMethod = '' } = useUserDetailsQuery({
    select: (data) => data.userLoginMethod,
  });

  const realm = useRealm();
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'pressed delete',
    });
    const emailMatch = isEmailMatch(email);
    if (!emailMatch) {
      setIsLoading(false);
      Toast.show({
        type: 'warningToast',
        text1: 'Please enter a valid email address',
      });
      return;
    }
    await deleteAccountFromServer(
      `UNDERAGE__email_${hasLoggedInViaEmail ? userLoginMethod : email}`,
      realm
    );
    setIsLoading(false);
  }, [
    deleteAccountFromServer,
    email,
    hasLoggedInViaEmail,
    isEmailMatch,
    realm,
    userLoginMethod,
  ]);

  const onPressContinue = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Continue button',
    });
    navigation.navigate('NotificationPermission');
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
    <ScreenFrame>
      <KeyboardAvoidingView
        enabled
        behavior="padding"
        keyboardVerticalOffset={100}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.wrapper}
          keyboardDismissMode="none"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
              <View style={{ gap: 16 }}>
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
                    Share your email ID with us and we will send you a birthday
                    wish and welcome you back on{' '}
                    <StyledText style={{ color: colors.primary.yaleBlue }}>
                      {eighteenthBirthday}! 🫶
                    </StyledText>
                  </StyledText>
                </Show>
              </View>
              <Show when={!hasLoggedInViaEmail && !isUnderageFlowActive}>
                <TextInput
                  placeholder="Add your email ID"
                  onChangeText={setEmail}
                />
              </Show>
            </View>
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
            <Show when={isUnderageFlowActive}>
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
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={styles.tnc}>
        <LinkText
          style={{ color: colors.primary.yaleBlue }}
          url={'https://terms-of-use.schmooze.tech/'}
          variant="b2-m"
        >
          Terms of Use
        </LinkText>
      </View>
    </ScreenFrame>
  );
};

export default AgeBlocker;
