import * as Haptics from 'expo-haptics';

import {
  AddPromptsScreen,
  AgeBlockerScreen,
  AgeFormNonAdScreen,
  AgeFormScreen,
  AppIntroVideoScreen,
  ArtistPreferencesScreen,
  CameraCaptureScreen,
  CsAdminMessagesScreen,
  DatingIntentionScreen,
  GenderFormScreen,
  IncognitoScreen,
  IntroVibeCheckScreen,
  LocationBlockerScreen,
  MatchMakerOnboardingChatScreen,
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  MemeLanguageScreen,
  MemePreferenceResultsScreen,
  MemeSwipeFUEScreen,
  MemeVibeInitScreen,
  MemeVibeScreen,
  NameGenderFormNonAdScreen,
  NameGenderFormScreen,
  NewCityLocationScreen,
  NotificationPermissionScreen,
  OnboardingInitScreen,
  OnboardingLocationScreen,
  PermissionsScreen,
  PhotoUploadScreen,
  ProfessionScreen,
  PromptsScreen,
  RejectedPhotoUploadScreen,
  SchmoozeIntroScreen,
  SchmoozerScreen,
  VoiceInputScreen,
  WatchlistPreferencesScreen,
  SchmoozeIntroGuide,
  SchmoozeIntroGuideStories,
} from './screens';
import { AlbumPickerScreen, MediaPicker } from '../Common';
import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, Linking, Modal } from 'react-native';
import { CenterModal, CenterModalRef } from '@components';
import {
  CommonActions,
  EventArg,
  useNavigation,
} from '@react-navigation/native';
import { NavigationProp, OnboardingFlowStackParamList, Props } from './types';
import { NoInternetModal, StepOnboardModal } from './components';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import {
  useAppAssets,
  useFetchInitData,
  useSendFacebookEventMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

import AiPhotoPickerInstructions from '../../aiphotopicker/AiPhotoPickerInstructions';
import { FinishOnboardingProvider } from './providers';
import { FlowName } from '@api/v1/auth/types';
import NetInfo from '@react-native-community/netinfo';
import { ReplyProvider } from '../PostOnboarding/screens/ChatMessages/providers';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getAge } from '@utils';
import navigatorOptions from '../navigatorOptions';
import { progressMap } from './hooks/progressMap';
import { useProfileProgress } from './hooks';

const OnboardingFlowStack =
  createNativeStackNavigator<OnboardingFlowStackParamList>();

const OnboardingFlow = ({ onComplete }: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const [isReady, setIsReady] = useState(false);
  const isRestoringRef = useRef(false);
  const { data } = useWelcomeApiQuery();
  const sentDropOffEvent = useRef(false);
  const [isStepModalVisible, setIsStepModalVisible] = useState(false);
  const noInternetModalRef = useRef<CenterModalRef>(null);
  const initializeProgress = useProfileProgress((state) => state.initialize);
  const { data: isMovieTvMusicEnabledInOnboarding } = useFetchInitData({
    select: (data) => data.isMovieTvMusicEnabledInOnboarding,
  });
  const { data: config } = useFetchInitData();

  const { data: userData, isLoading: userDataLoading } = useUserDetailsQuery({
    select: (data) => ({
      incognitoStatus: data.incognitoStatus,
      userId: data.userId,
      flowName: data.flowName,
      dobTs: data.dobTs,
      dob: data.dob,
      name: data.firstName,
      gender: data.gender,
      matchPreferences: data.matchWithGenders,
      photos: data.userMedia,
    }),
  });

  const onRetryInternet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    NetInfo.fetch().then((state) => {
      if (state.isInternetReachable) {
        noInternetModalRef.current?.dismiss();
      }
    });
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((event) => {
      const isInternetReachable = event.isInternetReachable;
      if (isInternetReachable === null || isInternetReachable) {
        noInternetModalRef.current?.dismiss();
      } else {
        noInternetModalRef.current?.present();
      }
    });
    return () => unsubscribe();
  }, []);

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  useEffect(() => {
    const stepsCount = isMovieTvMusicEnabledInOnboarding ? 11 : 9;

    // TODO: Initialize current step based on the data previously filled by user.
    initializeProgress(0, stepsCount);
  }, [initializeProgress, isMovieTvMusicEnabledInOnboarding]);

  const { data: assets } = useAppAssets();
  const { mutate: facebookMutate } = useSendFacebookEventMutation({});
  useEffect(() => {
    if (!assets) return;
    // preloadImages(
    //   [
    //     assets.gifs['age-blocker'],
    //     assets.gifs['meme-vibe-min'],
    //     assets.gifs['onboarding-hi-min'],
    //     assets.gifs['working'],
    //     assets.gifs['studying'],
    //     assets.gifs['notification'],
    //     assets.gifs['dating-min'],
    //     assets.gifs['people'],
    //     assets.gifs['underage-denied'],
    //     assets.gifs['waiting'],
    //     assets.other['underage-blocker'],
    //     assets.other['match_preference'],
    //     assets.other['meme_preference'],
    //     assets.other['user-placeholder'],
    //     assets.other['music-loading'],
    //     assets.other['movies-loading'],
    //     assets.other['user-placeholder'],
    //   ],
    //   'high'
    // );
  }, [assets]);

  useEffect(() => {
    const restoreState = async () => {
      // Placeholder data has userId 0 — skip until real data arrives
      if (!userData?.userId) {
        return;
      }
      if (isRestoringRef.current) {
        return;
      }
      isRestoringRef.current = true;
      try {
        const initialUrl = await Linking.getInitialURL();

        if (initialUrl == null) {
          // Only restore state if there's no deep link
          const savedStateString = primitiveStorage.getString(
            UserInfoStorageKeys.OnboardingNavState
          );
          const stateToUserIdMap = savedStateString
            ? JSON.parse(savedStateString)
            : undefined;
          const state = stateToUserIdMap?.[userData?.userId ?? ''];

          if (state !== undefined) {
            const lastRouteName =
              state.state.routes[state.state.routes.length - 1].name;
            console.log(
              `===> [OnboardingGuard] Saved nav state found, last route: ${lastRouteName}`
            );
            increaseProgress(progressMap[lastRouteName] ?? 0);
            setTimeout(() => {
              if (
                userData?.flowName &&
                userData.flowName !== FlowName.EXPLORE_MODE
              ) {
                setIsStepModalVisible(true);
              }
            }, 1000);
            const routesToNavigateToPhotoUpload = [
              'RejectedPhotoUpload',
              'CameraCapture',
              'MediaPicker',
              'AlbumPicker',
            ];
            if (routesToNavigateToPhotoUpload.includes(lastRouteName)) {
              console.log(
                `===> [OnboardingGuard] Redirecting to PhotoUpload from saved state`
              );
              navigation.navigate('PhotoUpload', {
                incognitoStatus: userData?.incognitoStatus ?? false,
                showPicker: false,
              });
            } else {
              console.log(
                `===> [OnboardingGuard] Restoring nav state to: ${lastRouteName}`
              );
              setTimeout(() => {
                navigation.dispatch(CommonActions.reset(state.state));
              }, 2000);
            }
          } else {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            console.log('===> [OnboardingGuard]', userData);
            if (!userData?.dobTs) {
              console.log(
                '===> [OnboardingGuard] dobTs missing, skipping guard'
              );
            } else if (userData?.dobTs) {
              const age = getAge(userData.dob);
              console.log(`===> [OnboardingGuard] dobTs present, age: ${age}`);
              if (age && age < 18) {
                const isUnderageFlowActive =
                  config?.isUnderageFlowActive ?? false;
                facebookMutate({
                  eventName: 'underage_user',
                });
                navigation.navigate('AgeBlocker', {
                  dobTs: userData.dob.toISOString(),
                  isUnderageFlowActive,
                  parent: 'age',
                });
              } else {
                // Check for required onboarding completion
                const hasName =
                  userData?.name && userData.name.trim().length > 0;
                const hasGender = userData?.gender;
                const hasMatchPreferences =
                  (userData?.matchPreferences?.length ?? 0) > 0;
                const isNewFlow = data?.onboardingFlowInit === 'NEW';
                console.log(
                  `===> [OnboardingGuard] Field check — hasName: ${!!hasName}, hasGender: ${!!hasGender}, hasMatchPreferences: ${hasMatchPreferences}, isNewFlow: ${isNewFlow}`
                );

                if (!hasName) {
                  console.log(
                    '===> [OnboardingGuard] Missing first_name, redirecting'
                  );
                  navigation.navigate(
                    !isNewFlow ? 'NameGenderFormNonAd' : 'NameGenderForm'
                  );
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.Onboarding,
                    eventName: 'Missing field redirect',
                    properties: { missing_field: 'first_name' },
                  });
                } else if (!hasGender) {
                  console.log(
                    '===> [OnboardingGuard] Missing gender, redirecting'
                  );
                  navigation.navigate(
                    isNewFlow ? 'NameGenderForm' : 'GenderForm'
                  );
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.Onboarding,
                    eventName: 'Missing field redirect',
                    properties: { missing_field: 'gender' },
                  });
                } else if (!hasMatchPreferences) {
                  console.log(
                    '===> [OnboardingGuard] Missing match preferences, redirecting'
                  );
                  navigation.navigate('MatchPreferences');
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.Onboarding,
                    eventName: 'Missing field redirect',
                    properties: { missing_field: 'match preferences' },
                  });
                } else {
                  console.log(
                    '===> [OnboardingGuard] All fields complete, navigating to NotificationPermission'
                  );
                  navigation.navigate('NotificationPermission', {
                    showProgress: true,
                  });
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.Onboarding,
                    eventName: 'Notification permission',
                    properties: { missing_field: null },
                  });
                }
              }
            }
          }
        }
      } finally {
        isRestoringRef.current = false;
        setIsReady(true);
      }
    };

    if (!isReady) {
      restoreState();
    }
    // return () => {
    //   clearTimeout(timeout);
    // };
  }, [
    config?.isUnderageFlowActive,
    data?.onboardingFlowInit,
    facebookMutate,
    increaseProgress,
    isReady,
    navigation,
    userData,
    userDataLoading,
  ]);
  const navEventStateListener = useCallback(
    (e: EventArg<'state'>) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = e.data as any;
      if (e.data && data?.state.routes.length > 1) {
        const objToSerialize = {};
        if (userData?.userId && e.data) {
          objToSerialize[userData.userId] = e.data;
        }
        primitiveStorage.set(
          UserInfoStorageKeys.OnboardingNavState,
          JSON.stringify(objToSerialize) ?? ''
        );
      }
    },
    [userData?.userId]
  );

  useEffect(() => {
    const unsubscribe = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        if (!sentDropOffEvent.current) {
          sentDropOffEvent.current = true;
          const state = navigation.getState();
          if (state)
            AnalyticsManager.logEvent({
              eventType: EventEnum.Onboarding,
              eventName: 'Dropped off step',
              properties: {
                screen: state.routes[state.routes.length - 1].name,
                onboarding_mode: userData?.flowName,
                source: data?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
              },
            });
        }
      } else if (state === 'active') {
        sentDropOffEvent.current = false;
      }
    });
    return () => {
      unsubscribe.remove();
    };
  }, [data?.onboardingFlowInit, navigation, userData?.flowName]);

  // While adding new screens, arrange according to the UX flow
  return (
    <>
      <FinishOnboardingProvider handler={onComplete}>
        <ReplyProvider>
          <OnboardingFlowStack.Navigator
            screenOptions={navigatorOptions}
            initialRouteName={
              data?.onboardingFlowInit === 'NEW'
                ? 'NameGenderForm'
                : 'OnboardingInit'
            }
            screenListeners={{
              state: navEventStateListener,
            }}
          >
            <OnboardingFlowStack.Screen
              component={OnboardingLocationScreen}
              name="OnboardingLocation"
            />
            <OnboardingFlowStack.Screen
              component={NewCityLocationScreen}
              name="NewCityLocation"
            />
            <OnboardingFlowStack.Screen
              component={OnboardingInitScreen}
              name="OnboardingInit"
            />
            <OnboardingFlowStack.Screen
              component={CameraCaptureScreen}
              name="CameraCapture"
            />
            <OnboardingFlowStack.Screen
              component={LocationBlockerScreen}
              name="LocationBlocker"
            />

            <OnboardingFlowStack.Screen
              component={NameGenderFormScreen}
              name="NameGenderForm"
            />
            <OnboardingFlowStack.Screen
              component={NameGenderFormNonAdScreen}
              name="NameGenderFormNonAd"
            />
            <OnboardingFlowStack.Screen
              component={AgeFormScreen}
              name="AgeForm"
            />
            <OnboardingFlowStack.Screen
              component={AgeFormNonAdScreen}
              name="AgeFormNonAd"
            />
            <OnboardingFlowStack.Screen
              component={AgeBlockerScreen}
              name="AgeBlocker"
              options={{ gestureEnabled: false }}
            />
            <OnboardingFlowStack.Screen
              component={ProfessionScreen}
              name="Profession"
              options={{ gestureEnabled: false }}
            />
            <OnboardingFlowStack.Screen
              component={PhotoUploadScreen}
              name="PhotoUpload"
            />
            <OnboardingFlowStack.Screen
              component={IncognitoScreen}
              name="Incognito"
            />

            <OnboardingFlowStack.Screen
              component={SchmoozerScreen}
              name="Schmoozer"
            />

            <OnboardingFlowStack.Screen
              component={WatchlistPreferencesScreen}
              name="WatchlistPreferences"
            />

            <OnboardingFlowStack.Screen
              component={ArtistPreferencesScreen}
              name="ArtistPreferences"
            />

            <OnboardingFlowStack.Screen
              component={MatchPreferencesInitScreen}
              name="MatchPreferencesInit"
              options={{ gestureEnabled: false }}
            />
            <OnboardingFlowStack.Screen
              component={MatchPreferencesScreen}
              name="MatchPreferences"
            />
            <OnboardingFlowStack.Screen
              component={DatingIntentionScreen}
              name="DatingIntention"
            />
            <OnboardingFlowStack.Screen
              component={MemeVibeInitScreen}
              name="MemeVibeInit"
              options={{ gestureEnabled: false }}
            />
            <OnboardingFlowStack.Screen
              component={MemeVibeScreen}
              name="MemeVibe"
              options={{ gestureEnabled: false }}
            />
            <OnboardingFlowStack.Screen
              component={MemeLanguageScreen}
              name="MemeLanguage"
            />
            <OnboardingFlowStack.Screen
              component={MemePreferenceResultsScreen}
              name="MemePreferenceResults"
            />
            <OnboardingFlowStack.Screen
              component={PermissionsScreen}
              name="Permissions"
            />
            <OnboardingFlowStack.Screen
              component={RejectedPhotoUploadScreen}
              name="RejectedPhotoUpload"
            />
            <OnboardingFlowStack.Screen
              component={GenderFormScreen}
              name="GenderForm"
            />
            <OnboardingFlowStack.Screen
              component={MediaPicker}
              name="MediaPicker"
            />
            <OnboardingFlowStack.Screen
              component={AlbumPickerScreen}
              name="AlbumPicker"
            />
            <OnboardingFlowStack.Screen
              component={PromptsScreen}
              name="Prompts"
            />
            <OnboardingFlowStack.Screen
              component={AddPromptsScreen}
              name="AddPrompts"
            />
            <OnboardingFlowStack.Screen
              component={SchmoozeIntroGuide}
              name="SchmoozeIntroGuide"
            />
            <OnboardingFlowStack.Screen
              component={SchmoozeIntroGuideStories}
              name="SchmoozeIntroGuideStories"
              options={{ animation: 'none' }}
            />
            <OnboardingFlowStack.Screen
              component={SchmoozeIntroScreen}
              name="SchmoozeIntro"
            />
            <OnboardingFlowStack.Screen
              component={IntroVibeCheckScreen}
              name="IntroVibeCheck"
              options={{ animation: 'none' }}
            />
            <OnboardingFlowStack.Screen
              component={AppIntroVideoScreen}
              name="AppIntroVideo"
            />
            <OnboardingFlowStack.Screen
              component={MemeSwipeFUEScreen}
              name="MemeSwipeFUE"
              options={{ gestureEnabled: false }}
            />

            <OnboardingFlowStack.Screen
              component={CsAdminMessagesScreen}
              name="CsAdminMessages"
            />

            <OnboardingFlowStack.Screen
              component={NotificationPermissionScreen}
              initialParams={{ showProgress: true }}
              name="NotificationPermission"
              options={{
                gestureEnabled: false,
              }}
            />
            <OnboardingFlowStack.Screen
              component={AiPhotoPickerInstructions}
              name="AiPhotoPickerInstructions"
            />
            <OnboardingFlowStack.Screen
              component={VoiceInputScreen}
              name="VoiceInput"
            />
            <OnboardingFlowStack.Screen
              component={MatchMakerOnboardingChatScreen}
              name="MatchMakerOnboardingChat"
            />
          </OnboardingFlowStack.Navigator>
        </ReplyProvider>
      </FinishOnboardingProvider>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isStepModalVisible}
      >
        <StepOnboardModal onClose={() => setIsStepModalVisible(false)} />
      </Modal>
      <CenterModal ref={noInternetModalRef} dismissible={false}>
        <NoInternetModal onRetry={onRetryInternet} />
      </CenterModal>
    </>
  );
};

export default OnboardingFlow;
