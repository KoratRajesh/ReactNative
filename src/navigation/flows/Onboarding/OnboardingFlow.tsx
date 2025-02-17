import {
  AddPromptsScreen,
  AgeBlockerScreen,
  AgeFormScreen,
  ArtistPreferencesScreen,
  CameraCaptureScreen,
  CsAdminMessagesScreen,
  DatingIntentionScreen,
  GenderFormScreen,
  IncognitoScreen,
  LocationBlockerScreen,
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  MemeLanguageScreen,
  MemePreferenceResultsScreen,
  MemeSwipeFUEScreen,
  MemeVibeInitScreen,
  MemeVibeScreen,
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
  SchmoozerScreen,
  WatchlistPreferencesScreen,
} from './screens';
import { AlbumPickerScreen, MediaPicker } from '../Common';
import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, Linking, Modal } from 'react-native';
import {
  CommonActions,
  EventArg,
  useNavigation,
} from '@react-navigation/native';
import { NavigationProp, OnboardingFlowStackParamList, Props } from './types';
import {
  MetaInfoStorageKeys,
  UserInfoStorageKeys,
  primitiveStorage,
} from '@storage';
import {
  SeedCollectionData,
  useAppAssets,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

import { FinishOnboardingProvider } from './providers';
import NetInfo from '@react-native-community/netinfo';
import { ReplyProvider } from '../PostOnboarding/screens/ChatMessages/providers';
import { NoInternetModal, StepOnboardModal } from './components';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '../navigatorOptions';
import { preloadImages, QueryKeyGenerator } from '@utils';
import { progressMap } from './hooks/progressMap';
import { useProfileProgress } from './hooks';
import { CenterModal, CenterModalRef } from '@components';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@providers';
import { OnboardingInputData } from '@hooks/onboarding/types';
import { UserProfile } from '@types';

const OnboardingFlowStack =
  createNativeStackNavigator<OnboardingFlowStackParamList>();

const OnboardingFlow = ({ onComplete }: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const [isReady, setIsReady] = useState(false);

  const sentDropOffEvent = useRef(false);
  const [isStepModalVisible, setIsStepModalVisible] = useState(false);
  const noInternetModalRef = useRef<CenterModalRef>(null);
  const initializeProgress = useProfileProgress((state) => state.initialize);
  const { data: isMovieTvMusicEnabledInOnboarding } = useFetchInitData({
    select: (data) => data.isMovieTvMusicEnabledInOnboarding,
  });

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      incognitoStatus: data.incognitoStatus,
      userId: data.userId,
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
  const queryClient = useQueryClient();

  useEffect(() => {
    const onboardData = primitiveStorage.getString(
      MetaInfoStorageKeys.OnboardingUserInfo
    );
    const onboardUserInfoJson = onboardData
      ? (JSON.parse(onboardData) as OnboardingInputData)
      : {};
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          firstName: onboardUserInfoJson.firstName ?? oldData.firstName,
          isNameHidden:
            onboardUserInfoJson.isNameHidden ?? oldData.isNameHidden,
          gender: onboardUserInfoJson.gender ?? oldData.gender,
          dob: onboardUserInfoJson.dob ?? oldData.dob,
          occupationalStatus:
            onboardUserInfoJson.occupationalStatus ??
            oldData.occupationalStatus,
          school: onboardUserInfoJson.school ?? oldData.school,
          work: onboardUserInfoJson.work ?? oldData.work,
          datingIntentions:
            onboardUserInfoJson.datingIntentions ?? oldData.datingIntentions,
          watchlist: onboardUserInfoJson.watchlist ?? oldData.watchlist,
          artists: onboardUserInfoJson.artists ?? oldData.artists,
          matchWithGenders:
            onboardUserInfoJson.matchWithGenders ?? oldData.matchWithGenders,
          matchWithMaxAge:
            onboardUserInfoJson.matchWithMaxAge ?? oldData.matchWithMaxAge,
          matchWithMinAge:
            onboardUserInfoJson.matchWithMinAge ?? oldData.matchWithMinAge,
        };
      }
    );
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUserMemeSeeds(),
      (oldData: SeedCollectionData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          vibeSeeds: onboardUserInfoJson.memeSeedItems ?? oldData.vibeSeeds,
          categorySeeds:
            onboardUserInfoJson.memeCategoryItems ?? oldData.categorySeeds,
          interestSeeds:
            onboardUserInfoJson.memeInterestItems ?? oldData.interestSeeds,
          languageSeeds:
            onboardUserInfoJson.memeLanguageItems ?? oldData.languageSeeds,
        };
      }
    );
  }, [queryClient]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((event) => {
      const isInternetReachable = event.isInternetReachable;
      if (isInternetReachable === null || isInternetReachable) {
        noInternetModalRef.current?.dismiss();
      } else {
        // noInternetModalRef.current?.present(); //TODO: remove after testing
      }
    });
    return () => unsubscribe();
  }, []);

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  AnalyticsManager.startRecording();
  useEffect(() => {
    const stepsCount = isMovieTvMusicEnabledInOnboarding ? 11 : 9;

    // TODO: Initialize current step based on the data previously filled by user.
    initializeProgress(0, stepsCount);
  }, [initializeProgress, isMovieTvMusicEnabledInOnboarding]);

  const { data: assets } = useAppAssets();

  useEffect(() => {
    if (!assets) return;
    preloadImages(
      [
        assets.gifs['age-blocker'],
        assets.gifs['meme-vibe-min'],
        assets.gifs['onboarding-hi-min'],
        assets.gifs['working'],
        assets.gifs['studying'],
        assets.gifs['notification'],
        assets.gifs['dating-min'],
        assets.gifs['people'],
        assets.gifs['underage-denied'],
        assets.gifs['waiting'],
        assets.other['underage-blocker'],
        assets.other['match_preference'],
        assets.other['meme_preference'],
        assets.other['user-placeholder'],
        assets.other['music-loading'],
        assets.other['movies-loading'],
        assets.other['user-placeholder'],
      ],
      'high'
    );
  }, [assets]);

  useEffect(() => {
    const restoreState = async () => {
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
            increaseProgress(progressMap[lastRouteName] ?? 0);
            setTimeout(() => {
              setIsStepModalVisible(true);
            }, 1000);
            const routesToNavigateToPhotoUpload = [
              'RejectedPhotoUpload',
              'CameraCapture',
              'MediaPicker',
              'AlbumPicker',
            ];
            if (routesToNavigateToPhotoUpload.includes(lastRouteName)) {
              navigation.navigate('PhotoUpload', {
                incognitoStatus: userData?.incognitoStatus ?? false,
                showPicker: false,
              });
            } else {
              navigation.dispatch(CommonActions.reset(state.state));
            }
          }
        }
      } finally {
        setIsReady(true);
      }
    };

    if (!isReady) {
      restoreState();
    }
    // return () => {
    //   clearTimeout(timeout);
    // };
  }, [increaseProgress, isReady, navigation, userData]);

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
  }, [navigation]);

  // While adding new screens, arrange according to the UX flow
  return (
    <>
      <FinishOnboardingProvider handler={onComplete}>
        <ReplyProvider>
          <OnboardingFlowStack.Navigator
            initialRouteName="OnboardingLocation"
            screenOptions={navigatorOptions}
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
              component={AgeFormScreen}
              name="AgeForm"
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
              name="NotificationPermission"
              options={{
                gestureEnabled: false,
              }}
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
