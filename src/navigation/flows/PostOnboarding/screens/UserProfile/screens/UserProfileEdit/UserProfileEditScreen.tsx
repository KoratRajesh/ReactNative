import { AppState, AppStateStatus, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import {
  BottomSheetProvider,
  CrossIcon,
  TopNavIconButton,
  ScreenFrame,
  StyledText,
  Toast,
  FloatingButton,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
} from '@components';

import * as Haptics from 'expo-haptics';

import {
  Card,
  EarlyUserBadgeModal,
  ProfileProgressBar,
  VerificationResultModal,
  ViewProfileSheet,
} from './components';

import { ToastProvider, queryClient, useQueryClient } from '@providers';

import styles from './styles';
import { dimensions, colors } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import Animated from 'react-native-reanimated';

import { default as RNToast } from 'react-native-toast-message';
import RejectedPhotoBlocker from '../../../RejectedPhotoBlocker';
import { IncognitoOnModal } from '@navigation/flows/PostOnboarding/components';
import { PauseInfoModal } from '@navigation/flows/Common';
import { useIsFocused } from '@react-navigation/native';

const BOTTOM_SHEEET_BG = '#CDE7F9';

const UserProfileEditScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [isBlockerModalVisible, setIsBlockerModalVisible] = useState(false);
  const [isIncognitoModalVisible, setIsIncognitoModalVisible] = useState(false);
  const [isEarlyUserModalOpen, setIsEarlyUserModalOpen] = useState(false);
  const [showProfileCompleteModal, setShowProfileCompleteModal] =
    useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const { data } = useUserDetailsQuery();
  const viewProfileRef = useRef<BottomSheetRef>(null);

  const profileRef = useRef<UserProfile | undefined>();

  useEffect(() => {
    const profileData = queryClient.getQueryData<UserProfile>(
      QueryKeyGenerator.SelfUser()
    );
    profileRef.current = profileData;
  }, []);

  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) {
      const differingFields: Partial<UserProfile> = {};
      for (const key of Object.keys(profileRef.current ?? {})) {
        if (
          data &&
          profileRef.current &&
          profileRef.current[key] !== data[key]
        ) {
          differingFields[key] = data[key];
        }
      }
      console.log('differing fields', differingFields);
      profileRef.current = data;
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Navigated From Screen',
        properties: {
          ...differingFields,
        },
      });
    }
  }, [data, isFocused]);
  const appState = useRef(AppState.currentState);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (appState.current === 'active' && nextAppState === 'background') {
        const differingFields: Partial<UserProfile> = {};
        for (const key of Object.keys(profileRef.current ?? {})) {
          if (
            data &&
            profileRef.current &&
            profileRef.current[key] !== data[key]
          ) {
            differingFields[key] = data[key];
          }
        }
        profileRef.current = data;
        console.log('differing fields', differingFields);
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Navigated From Screen',
          properties: {
            ...differingFields,
          },
        });
      }
    },
    [data]
  );
  useEffect(() => {
    const unsubscribe = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      unsubscribe.remove();
    };
  }, [handleAppStateChange]);

  const onPressFloatingButton = () => {
    viewProfileRef.current?.present();
  };

  const routeToProfileVerification = () => {
    if (data?.verificationState === 'REJECTED') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Retry Verification Button',
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Verify Profile Button',
      });
    }
    navigation.navigate('ProfileVerification', {
      screen: 'PoseVerificationInstructions',
    });
  };

  const { mutateAsync } = useInitDataMutation();

  const navigateToPreviousScreen = () => {
    const differingFields: Partial<UserProfile> = {};
    for (const key of Object.keys(profileRef.current ?? {})) {
      if (data && profileRef.current && profileRef.current[key] !== data[key]) {
        differingFields[key] = data[key];
      }
    }
    console.log(differingFields);
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Cross Button',
      properties: {
        changedProfile: {
          ...differingFields,
        },
      },
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data: config } = useFetchInitData({});

  const { data: overallConfig } = useFetchInitData();

  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  useEffect(() => {
    if (config) {
      if (
        !!config &&
        !config.userAppConfig.earlyUserModalShown &&
        percentComplete == 100 &&
        config.isEarlyUserFlowEnabled
      ) {
        mutateAsync({ earlyUserModalShown: true });
        setIsEarlyUserModalOpen(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    }
  }, [config, percentComplete, mutateAsync]);

  const client = useQueryClient();
  useEffect(() => {
    if (data?.showVerificationModal ?? false) {
      if (data?.verificationState === 'VERIFIED') {
        RNToast.show({
          type: 'customToast',
          text1:
            'Verification successful. A badge will be added to your profile!',

          props: {
            imageSource: require('@images/profile-verification-screen/verified-icon.webp'),
          },
        });
      } else if (data?.verificationState === 'REJECTED__POSE_NOT_MATCH') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.VerificationFailedPrompt,
          eventName: 'Appeared',
          properties: {
            reason_of_failure: 'pose_not_match',
          },
        });
        navigation.navigate('ProfileVerification', {
          screen: 'PhotoConfirmation',
          params: {
            isRejectedPose: true,
            photoPath: '',
          },
        });
      }
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showVerificationModal: false,
        };
      });
    }
    if (data?.showBadPhotoBlocker === true) {
      setIsBlockerModalVisible(true);
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showBadPhotoBlocker: false,
        };
      });
    }
  }, [data, client, navigation]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  useEffect(() => {
    if (route.params.openCompletetionModal) {
      setShowProfileCompleteModal(true);
    } else {
      setShowProfileCompleteModal(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (route.params.incognitoStatus) {
      setIsIncognitoModalVisible(true);
    }
  }, [route.params.incognitoStatus]);

  useEffect(() => {
    if (data?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [data?.pauseStatus]);

  // TODO: Move provider at the root entry point where all providers are defined.
  return (
    <ToastProvider toastComponent={Toast}>
      <BottomSheetProvider>
        <ScreenFrame screenName="Edit profile screen">
          <View style={[styles.wrapper, wrapperStyle]}>
            <View style={styles.headerWrapper}>
              <View style={styles.titleWrapper}>
                <TopNavIconButton
                  size="md"
                  icon={
                    <CrossIcon color={colors.blueTypo} size={dimensions[4.5]} />
                  }
                  onPress={navigateToPreviousScreen}
                />
                <OutlinedText variant="h2-pro">Edit Profile</OutlinedText>
              </View>
            </View>
            {(data?.badges?.length ?? 0) >
            0 ? null : overallConfig?.isEarlyUserFlowEnabled ? (
              <View style={styles.earlyUserBadgeWrapper}>
                <StyledText variant="b2-b">
                  Get your early user badge
                </StyledText>
                <StyledText
                  variant="c1-m"
                  style={{
                    color: colors.onyx,
                  }}
                >
                  Complete & verify your profile
                </StyledText>
                <FastImage
                  source={require('@images/user-profile-edit-screen/crown.webp')}
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    height: dimensions[8],
                    width: dimensions[8],
                  }}
                />
              </View>
            ) : null}
            <View style={styles.innerWrapper}>
              <ProfileProgressBar />

              <Card
                openProfileCompleteModal={showProfileCompleteModal}
                routeToProfileVerification={routeToProfileVerification}
                scrollTo={route.params.scrollToSection}
                navigateToEditArtistPreferences={() => {
                  navigation.navigate('EditArtistPreferences');
                }}
                navigateToWatchlistPreferences={() => {
                  navigation.navigate('EditWatchlistPreferences');
                }}
                routeToRejectedPose={() => {
                  navigation.navigate('ProfileVerification', {
                    screen: 'PhotoConfirmation',
                    params: {
                      isRejectedPose: true,
                      photoPath: '',
                    },
                  });
                }}
              />
            </View>
          </View>
          <Animated.View style={styles.floatingButton}>
            <FloatingButton
              colorScheme="blue"
              colorVariant="gradient"
              icon={
                <FastImage
                  source={require('@images/user-profile-edit-screen/Eye.webp')}
                  style={styles.floatingButtonIcon}
                />
              }
              onPress={onPressFloatingButton}
            />
          </Animated.View>
        </ScreenFrame>
        <Modal
          transparent
          animationType="fade"
          visible={isModalOpen}
          onRequestClose={() => setIsModalOpen(false)}
        >
          <VerificationResultModal
            onPressClose={() => {
              setIsModalOpen(false);
            }}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={isEarlyUserModalOpen}
          onRequestClose={() => setIsEarlyUserModalOpen(false)}
        >
          <EarlyUserBadgeModal
            onPressClose={() => {
              setIsEarlyUserModalOpen(false);
            }}
          />
        </Modal>
        <Modal animationType="fade" visible={isBlockerModalVisible}>
          <RejectedPhotoBlocker
            onClickChallengeDismiss={() => {
              setIsBlockerModalVisible(false);
            }}
            onClickCustomerSupport={() => {
              navigation.navigate('ChatMessages', {
                screen: 'CSChatMessagesList',
              });
            }}
            onClickIncognitoCallback={() => {
              navigation.navigate('UserProfile', {
                screen: 'UserProfileIncognito',
              });
            }}
            onClickUploadCallback={() => {
              setIsBlockerModalVisible(false);
            }}
          />
        </Modal>
        <Modal
          transparent
          animationType="fade"
          visible={isIncognitoModalVisible}
        >
          <IncognitoOnModal
            screen="photo"
            onClose={() => setIsIncognitoModalVisible(false)}
            onPressCTA={() => setIsIncognitoModalVisible(false)}
          />
        </Modal>
        <Modal transparent animationType="fade" visible={showPauseModal}>
          <PauseInfoModal
            type={'editProfile'}
            onDismiss={() => {
              setShowPauseModal(false);
            }}
            onPressCTAText={() => {
              setShowPauseModal(false);
            }}
          />
        </Modal>
        <BottomSheet
          ref={viewProfileRef}
          backgroundStyle={{ backgroundColor: BOTTOM_SHEEET_BG }}
          snapPoints={['90%']}
          handleIndicatorStyle={{
            backgroundColor: colors.white,
            width: 60,
            height: 6,
            marginTop: 6,
            marginBottom: 12,
          }}
        >
          <ViewProfileSheet />
        </BottomSheet>
      </BottomSheetProvider>
    </ToastProvider>
  );
};

export default UserProfileEditScreen;
