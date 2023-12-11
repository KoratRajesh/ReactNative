import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AgeFormScreen,
  LocationBlockerScreen,
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  ArtistPreferencesScreen,
  MemeLanguageScreen,
  MemePreferenceResultsScreen,
  MemeVibeScreen,
  NameGenderFormScreen,
  OnboardingInitScreen,
  OnboardingLocationScreen,
  PermissionsScreen,
  PhotoUploadScreen,
  ProfessionScreen,
  SchmoozerScreen,
  WatchlistPreferencesScreen,
  RejectedPhotoUploadScreen,
  CustomerSupportChat,
  IncognitoScreen,
  GenderFormScreen,
  NewCityLocationScreen,
  MemeSwipeFUEScreen,
} from './screens';

import { FinishOnboardingProvider } from './providers';

import { useProfileProgress } from './hooks';

import navigatorOptions from '../navigatorOptions';

import { OnboardingFlowStackParamList, Props } from './types';
import { ToastProvider } from '@providers';
import { Toast } from '@components';
import { useFetchInitData } from '@hooks';
import { AnalyticsManager } from '@managers';
import { ReplyProvider } from '../PostOnboarding/screens/ChatMessages/providers';
import { AlbumPickerScreen, MediaPicker } from '../Common';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';

const OnboardingFlowStack =
  createNativeStackNavigator<OnboardingFlowStackParamList>();

const OnboardingFlow = ({ onComplete }: Props) => {
  const initializeProgress = useProfileProgress((state) => state.initialize);
  const { data: isMovieTvMusicEnabledInOnboarding } = useFetchInitData({
    select: (data) => data.isMovieTvMusicEnabledInOnboarding,
  });
  useFetchInitData();
  AnalyticsManager.startRecording();
  useEffect(() => {
    const stepsCount = isMovieTvMusicEnabledInOnboarding ? 11 : 9;

    // TODO: Initialize current step based on the data previously filled by user.
    initializeProgress(0, stepsCount);
  }, [initializeProgress, isMovieTvMusicEnabledInOnboarding]);

  // While adding new screens, arrange according to the UX flow
  return (
    <ToastProvider toastComponent={Toast}>
      <FinishOnboardingProvider handler={onComplete}>
        <ReplyProvider>
          <OnboardingFlowStack.Navigator
            initialRouteName="OnboardingLocation"
            screenOptions={navigatorOptions}
            screenListeners={{
              state: (e) => {
                const data = e.data as any;
                if (e.data && data?.state.routes.length > 1) {
                  primitiveStorage.set(
                    UserInfoStorageKeys.OnboardingNavState,
                    JSON.stringify(e.data ?? {}) ?? ''
                  );
                }
              },
            }}
          >
            <OnboardingFlowStack.Screen
              component={OnboardingLocationScreen}
              name="OnboardingLocation"
            />
            <OnboardingFlowStack.Screen
              component={LocationBlockerScreen}
              name="LocationBlocker"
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
              component={NameGenderFormScreen}
              name="NameGenderForm"
            />
            <OnboardingFlowStack.Screen
              component={AgeFormScreen}
              name="AgeForm"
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
              component={CustomerSupportChat}
              name="CustomerSupportChat"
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
              component={MemeSwipeFUEScreen}
              name="MemeSwipeFUE"
              options={{ gestureEnabled: false }}
            />
          </OnboardingFlowStack.Navigator>
        </ReplyProvider>
      </FinishOnboardingProvider>
    </ToastProvider>
  );
};

export default OnboardingFlow;
