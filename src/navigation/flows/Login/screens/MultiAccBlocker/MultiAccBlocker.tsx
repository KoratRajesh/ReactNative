import { View } from 'react-native';
import {
  BackWithShaftIcon,
  BaseButton,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';
import { ProfileCard } from './components';
import { Props } from './types';
import { useAuth, useDeleteConnectedAccounts } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Logger } from '@utils';
import { useCallback } from 'react';
import {
  signInFirebaseWithApple,
  signInFirebaseWithGoogle,
} from '@hooks/auth/useAuth/utils';
import Toast from 'react-native-toast-message';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const MultiAccBlocker = ({ navigation, route }: Props) => {
  const { currentProviderMeta, data, onSelectUser } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const signInUserWithApple = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Apple Login Button blocker',
    });
    try {
      const userDetails = await signInFirebaseWithApple();
      await signInWithApple(userDetails);
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
      });
      Logger.error({
        error: new Error('Failed to sign in with Apple'),
      });
    }
  }, [signInWithApple]);
  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);

  const signInUserWithGoogle = useCallback(
    async (userLoginMethod: string) => {
      const userDetails = await signInFirebaseWithGoogle();
      if (userLoginMethod !== currentProviderMeta) {
        Toast.show({
          type: 'warningToast',
          text1: 'You cannot login with the same account',
          position: 'bottom',
        });
        await GoogleSignin.signOut();
        return;
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.LoginScreen,
        eventName: 'Google Login Button blocker',
      });
      try {
        await signInWithGoogle(userDetails);
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Login,
          eventName: 'Firebase Auth Failed',
          properties: {
            error: error.toString(),
          },
        });
        Logger.error({
          error: new Error('Failed to sign in with Google'),
        });
      }
    },
    [currentProviderMeta, signInWithGoogle]
  );

  const { mutate, isLoading } = useDeleteConnectedAccounts({
    onSuccess: () => {
      navigateToPrevScreen();
    },
  });

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);
  const onPressProfile = useCallback(
    async (userLoginMethod: string, userId: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MultipleAccountBlocker,
        eventName: 'Login',
        properties: {
          device_id: AnalyticsManager.deviceKey,
          user_id: userId,
        },
      });
      const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format for international phone numbers
      const isPhoneNumber = phoneRegex.test(userLoginMethod);
      const isAppleId = userLoginMethod.toLowerCase().includes('apple');
      if (isPhoneNumber) {
        navigateToPrevScreen();
        onSelectUser(userLoginMethod);
      } else if (isAppleId) {
        await signInUserWithApple();
        // apple auth
      } else {
        // google auth
        await signInUserWithGoogle(userLoginMethod);
      }
    },
    [
      navigateToPrevScreen,
      onSelectUser,
      signInUserWithApple,
      signInUserWithGoogle,
    ]
  );
  const onPressDeleteAll = useCallback(async () => {
    const userIds = data.map((profile) => profile.userId);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MultipleAccountBlocker,
      eventName: 'Delete',
      properties: {
        device_id: AnalyticsManager.deviceKey,
        user_ids: userIds,
      },
    });
    const event: 'SOFT_DELETE' | 'DELETE_FEEDBACK' | 'RESET' = 'SOFT_DELETE';
    const payload = userIds.map((userId) => {
      return {
        user_id: userId,
        payload: {
          event,
          reason: 'Connected account',
          reasonMoreText: 'Deleting Connected accounts',
        },
      };
    });
    await mutate({ data: payload });
  }, [data, mutate]);
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.upperWrapper}>
          <View style={styles.textWrapper}>
            <StyledText variant="h3">
              Delete existing accounts to create a new account
            </StyledText>
            <StyledText style={{ color: colors.typography.onyx }} variant="h4">
              You have {data.length} active profiles
            </StyledText>
          </View>
          <FlatList
            contentContainerStyle={styles.list}
            data={data}
            renderItem={({ item }) => (
              <ProfileCard
                profile={item}
                onPressLogin={() =>
                  onPressProfile(item.userLoginMethod, item.userId)
                }
              />
            )}
          />
        </View>
      </View>
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.text} variant="b2-m">
          Your existing accounts must be deleted before creating new one from
          this device
        </StyledText>
        <BaseButton
          isDisabled={isLoading}
          isLoading={isLoading}
          label="Delete all active profiles"
          onPress={onPressDeleteAll}
        />
      </View>
    </ScreenFrame>
  );
};

export default MultiAccBlocker;
