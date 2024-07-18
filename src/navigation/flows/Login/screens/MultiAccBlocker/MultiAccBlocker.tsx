import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  BaseButton,
  LoadingModal,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Modal, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import {
  signInFirebaseWithApple,
  signInFirebaseWithGoogle,
} from '@hooks/auth/useAuth/utils';
import {
  useAuth,
  useDeleteConnectedAccounts,
  useFetchConnectedAccounts,
} from '@hooks';
import { useCallback, useEffect, useState } from 'react';

import { AppleUserDetails } from '../PhoneNumber/components/AppleSignInButton/types';
import { FlatList } from 'react-native-gesture-handler';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Logger } from '@utils';
import { ProfileCard } from './components';
import { Props } from './types';
import Toast from 'react-native-toast-message';
import auth from '@react-native-firebase/auth';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MultiAccBlocker = ({ navigation, route }: Props) => {
  const { data, onSelectUser } = route.params;
  const [connectedProfiles, setConnectedProfiles] = useState(route.params.data);
  const { top } = useSafeAreaInsets();
  const [isLocalLoading, setIsLocalLoading] = useState(false);
  const { mutateAsync: fetchConnectedAccounts } = useFetchConnectedAccounts({});
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const signInUserWithApple = useCallback(
    async (userDetails: AppleUserDetails) => {
      setIsLocalLoading(false);
      AnalyticsManager.logEvent({
        eventType: EventEnum.LoginScreen,
        eventName: 'Apple Login Button blocker',
      });
      try {
        await signInWithApple(userDetails);
        setIsLocalLoading(false);
      } catch (error) {
        setIsLocalLoading(false);
        AnalyticsManager.logEvent({
          eventType: EventEnum.Login,
          eventName: 'Firebase Auth Failed',
        });
        Logger.error({
          error: new Error('Failed to sign in with Apple'),
        });
      }
    },
    [signInWithApple]
  );
  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);

  const localSignout = useCallback(async () => {
    await GoogleSignin.signOut();
    await auth().signOut();
  }, []);

  const checkForConnectedAccounts = useCallback(
    async (
      providerMeta: string,
      isAppleLogin: boolean,
      callback: () => Promise<void>,
      appleIdToken?: string
    ) => {
      const payload = {
        provider_meta: providerMeta,
        is_apple_login: isAppleLogin,
      };
      if (appleIdToken) {
        payload['apple_id_token'] = appleIdToken;
      }
      const data = await fetchConnectedAccounts(payload);
      if (data.length > 0) {
        setIsLocalLoading(false);
        await localSignout();
        setConnectedProfiles(data);
      } else {
        setIsLocalLoading(false);
        callback();
      }
    },
    [fetchConnectedAccounts, localSignout]
  );

  const signInUserWithGoogle = useCallback(
    async (userLoginMethod: string) => {
      setIsLocalLoading(false);
      const userDetails = await signInFirebaseWithGoogle();
      if (userDetails.email !== userLoginMethod) {
        Toast.show({
          type: 'warningToast',
          text1: 'You cannot login with another account',
        });
        await localSignout();
        setIsLocalLoading(false);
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
    [localSignout, signInWithGoogle]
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
      setIsLocalLoading(true);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MultipleAccountBlocker,
        eventName: 'Login',
        properties: {
          device_id: AnalyticsManager.deviceKey,
          user_id: userId,
        },
      });
      const isAppleId = userLoginMethod.toLowerCase().includes('apple');
      const isEmail = userLoginMethod.includes('@');
      if (isEmail) {
        await checkForConnectedAccounts(
          userLoginMethod,
          false,
          async () => await signInUserWithGoogle(userLoginMethod)
        );
      } else if (isAppleId) {
        setIsLocalLoading(false);
        const userDetails = await signInFirebaseWithApple();
        if (!userDetails) return;
        const idToken = await userDetails.firebaseUser.getIdToken();
        await checkForConnectedAccounts(
          idToken,
          true,
          async () => await signInUserWithApple(userDetails),
          userDetails.appleIdToken
        );
      } else {
        await checkForConnectedAccounts(userLoginMethod, false, async () => {
          setIsLocalLoading(false);
          navigateToPrevScreen();
          onSelectUser(userLoginMethod);
        });
      }
    },
    [
      checkForConnectedAccounts,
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

  useEffect(() => {
    localSignout();
  }, [localSignout]);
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
            data={connectedProfiles}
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
      <Modal
        transparent
        animationType="fade"
        visible={isLoading || isLocalLoading}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default MultiAccBlocker;
