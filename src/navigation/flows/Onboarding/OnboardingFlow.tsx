import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  MemeLanguageScreen,
  MemePreferenceResultsScreen,
  MemeVibeScreen,
  OnboardingInitScreen,
  PermissionsScreen,
  ProfileFormScreen,
  UserDetailsFormFieldAttributes,
} from './screens';

import { FinishOnboardingProvider } from './providers';
import { ToastProvider } from '@providers';
import { Toast } from '@components';

import { useProfileProgress } from './hooks';

import navigatorOptions from '../navigatorOptions';

import {
  OnboardingFlowRoutes,
  OnboardingFlowStackParamList,
  Props,
} from './types';

const OnboardingFlowStack =
  createNativeStackNavigator<OnboardingFlowStackParamList>();

const formFields = [
  {
    name: 'NAME',
    isMandatory: true,
  },
  {
    name: 'AGE',
    isMandatory: true,
  },
  {
    name: 'GENDER',
    isMandatory: true,
  },
  {
    name: 'PRONOUNS',
    isMandatory: false,
  },
  {
    name: 'GALLERY',
    isMandatory: false,
  },
] satisfies UserDetailsFormFieldAttributes[];

const OnboardingFlow = ({ onComplete }: Props) => {
  const initializeProgress = useProfileProgress((state) => state.initialize);
  useEffect(() => {
    const stepsCount =
      1 + formFields.length + (OnboardingFlowRoutes.length - 2);

    // TODO: Initialize current step based on the data previously filled by user.
    initializeProgress(0, stepsCount);
  }, [initializeProgress]);

  return (
    <ToastProvider toastComponent={Toast}>
      <FinishOnboardingProvider handler={onComplete}>
        <OnboardingFlowStack.Navigator
          initialRouteName="OnboardingInit"
          screenOptions={navigatorOptions}
        >
          <OnboardingFlowStack.Screen
            component={ProfileFormScreen}
            initialParams={{ formFields }}
            name="ProfileForm"
          />

          <OnboardingFlowStack.Screen
            component={OnboardingInitScreen}
            name="OnboardingInit"
          />

          <OnboardingFlowStack.Screen
            component={MatchPreferencesInitScreen}
            name="MatchPreferencesInit"
          />
          <OnboardingFlowStack.Screen
            component={MatchPreferencesScreen}
            name="MatchPreferences"
          />
          <OnboardingFlowStack.Screen
            component={MemeVibeScreen}
            name="MemeVibe"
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
        </OnboardingFlowStack.Navigator>
      </FinishOnboardingProvider>
    </ToastProvider>
  );
};

export default OnboardingFlow;
