import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  BaseButton,
  BottomModal,
  BottomModalRef,
  LoadingModal,
  ScreenFrame,
  StyledText,
  TextDivider,
  TopNavIconButton,
} from '@components';
import { Modal, Pressable, View } from 'react-native';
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
import { useCallback, useEffect, useRef, useState } from 'react';

import { AppleUserDetails } from '../PhoneNumber/components/AppleSignInButton/types';
import { ScrollView } from 'react-native-gesture-handler';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { getAge, Logger, truncateText } from '@utils';
import { DeleteConnectedAccModal, ProfileCard } from './components';
import { Props } from './types';
import Toast from 'react-native-toast-message';
import auth from '@react-native-firebase/auth';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConnectedProfile } from '@api/v1/auth/types';

const MultiAccBlocker = ({ navigation, route }: Props) => {
  const deletionModalRef = useRef<BottomModalRef>(null);
  const { data, onSelectUser, providerMeta } = route.params;
  const [connectedProfiles, setConnectedProfiles] = useState(route.params.data);
  const { top } = useSafeAreaInsets();
  const [isLocalLoading, setIsLocalLoading] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<number>(
    route.params.data[0]['userId']
  );
  const firstTimeRef = useRef<boolean>(true);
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
        return true;
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Login,
          eventName: 'Firebase Auth Failed',
        });
        Logger.error({
          error: new Error('Failed to sign in with Apple'),
        });
        return false;
      }
    },
    [signInWithApple]
  );
  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);
  const { mutate, isLoading } = useDeleteConnectedAccounts({});

  const localSignout = useCallback(async () => {
    await GoogleSignin.signOut();
    await auth().signOut();
  }, []);

  const deleteAccounts = useCallback(
    async (userIds) => {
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
    },
    [mutate]
  );

  const executeDelete = useCallback(async () => {
    const usersToDelete = data.filter(
      (item) => item.userId !== selectedProfile
    );
    if (usersToDelete.length > 0) {
      await deleteAccounts(usersToDelete.map((item) => item.userId));
    }
  }, [data, deleteAccounts, selectedProfile]);

  const checkForConnectedAccounts = useCallback(
    async (
      providerMeta: string,
      isAppleLogin: boolean,
      callback: () => Promise<boolean>,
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
      if (data.profiles.length > 0) {
        setIsLocalLoading(false);
        await localSignout();
        setConnectedProfiles(data.profiles);
      } else {
        setIsLocalLoading(false);
        const loginSuccess = await callback();
        if (!loginSuccess) return;
        await executeDelete();
      }
    },
    [executeDelete, fetchConnectedAccounts, localSignout]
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
        return false;
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.LoginScreen,
        eventName: 'Google Login Button blocker',
      });
      try {
        await signInWithGoogle(userDetails);
        return true;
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
        return false;
      }
    },
    [localSignout, signInWithGoogle]
  );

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
        setIsLocalLoading(false);
        await checkForConnectedAccounts(userLoginMethod, false, async () => {
          setIsLocalLoading(false);
          navigateToPrevScreen();
          onSelectUser(userLoginMethod);
          return true;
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

  const renderItem = ({ item }: { item: ConnectedProfile }) => {
    const age = getAge(item.dob);
    return (
      <Pressable key={item.userId} onPress={() => onClickProfile(item.userId)}>
        <ProfileCard
          activeItems={item.activeItems}
          daysDifference={item.daysDifference}
          isSelected={item.userId === selectedProfile}
          source={{ uri: item.photoUrl }}
          subtitle={`Login: ${truncateText(item.userLoginMethod, 40)}`}
          title={`${item.firstName ?? '-'}, ${age}`}
          userId={item.userId}
        />
      </Pressable>
    );
  };

  const onPressLoginContinue = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MultipleAccountBlocker,
      eventName: 'Continue and Delete',
      properties: {
        device_id: AnalyticsManager.deviceKey,
      },
    });
    deletionModalRef.current?.dismiss();
    if (selectedProfile === -1) {
      navigateToPrevScreen();
      executeDelete();
      return;
    }
    const profile = data.find((item) => item.userId === selectedProfile);
    if (!profile) return;
    await onPressProfile(profile.userLoginMethod, profile.userId);
  }, [
    data,
    executeDelete,
    navigateToPrevScreen,
    onPressProfile,
    selectedProfile,
  ]);

  const presentDeleteModal = useCallback(() => {
    if (connectedProfiles.length > 1 || selectedProfile === -1) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MultipleAccountBlocker,
        eventName: 'Continue',
        properties: {
          device_id: AnalyticsManager.deviceKey,
        },
      });
      deletionModalRef.current?.present();
      return;
    }
    onPressLoginContinue();
  }, [connectedProfiles.length, onPressLoginContinue, selectedProfile]);

  const renderedAccounts = connectedProfiles.map((item) =>
    renderItem({ item })
  );

  useEffect(() => {
    if (firstTimeRef.current) {
      localSignout();
      firstTimeRef.current = false;
    }
  }, [localSignout]);

  const onClickProfile = (id: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MultipleAccountBlocker,
      eventName: 'Select profile',
      properties: {
        device_id: AnalyticsManager.deviceKey,
        user_id: id,
      },
    });
    setSelectedProfile(id);
  };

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
              Looks like you have multiple accounts, you can{' '}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="h3"
              >
                only keep one
              </StyledText>
            </StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-m"
            >
              Select the account you want to use
            </StyledText>
          </View>
          <ScrollView
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          >
            {renderedAccounts}
            <TextDivider text="or" variant="blue" />
            <Pressable onPress={() => onClickProfile(-1)}>
              <ProfileCard
                daysDifference={-1}
                isSelected={selectedProfile === -1}
                source={require('@images/common/user-white-placeholder.webp')}
                subtitle={`Login: ${providerMeta}`}
                title="Create a new account"
                userId={-1}
              />
            </Pressable>
          </ScrollView>
        </View>
      </View>
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.text} variant="c1-m">
          You can only have 1 active account at a time. All the other accounts
          will need to be deleted
        </StyledText>
        <BaseButton
          isDisabled={isLoading}
          isLoading={isLoading}
          label="Continue"
          onPress={presentDeleteModal}
        />
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={isLoading || isLocalLoading}
      >
        <LoadingModal />
      </Modal>
      <BottomModal ref={deletionModalRef}>
        <DeleteConnectedAccModal
          selectedPtofile={selectedProfile}
          source={
            selectedProfile === -1
              ? require('@images/common/user-white-placeholder.webp')
              : {
                  uri:
                    data.find((item) => item.userId === selectedProfile)
                      ?.photoUrl ?? '',
                }
          }
          userLoginMethod={
            selectedProfile === -1
              ? providerMeta
              : data.find((item) => item.userId === selectedProfile)
                  ?.userLoginMethod ?? ''
          }
          onPressContinue={onPressLoginContinue}
        />
      </BottomModal>
    </ScreenFrame>
  );
};

export default MultiAccBlocker;
