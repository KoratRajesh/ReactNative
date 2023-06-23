import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AgeFormScreen,
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  MemeLanguageScreen,
  MemePreferenceResultsScreen,
  MemeVibeScreen,
  NameGenderFormScreen,
  OnboardingInitScreen,
  PermissionsScreen,
  PhotoUploadScreen,
  ProfessionScreen,
  ProfileFormScreen,
  ProfilePicFormScreen,
  SchmoozerScreen,
  UserDetailsFormFieldAttributes,
} from './screens';

import { FinishOnboardingProvider } from './providers';

import { useProfileProgress } from './hooks';

import navigatorOptions from '../navigatorOptions';

import {
  OnboardingFlowRoutes,
  OnboardingFlowStackParamList,
  Props,
} from './types';
import type { AgeRoute, ProfessionRoute } from './screens';
import { ToastProvider } from '@providers';
import { Toast } from '@components';

const OnboardingFlowStack =
  createNativeStackNavigator<OnboardingFlowStackParamList>();

const initialAgeFormParams: AgeRoute = { gender: null, firstName: '' };
const initialProfessionParams: ProfessionRoute = {
  ...initialAgeFormParams,
  dob: new Date().toISOString(),
};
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

  // While adding new screens, arrange according to the UX flow
  return (
    <ToastProvider toastComponent={Toast}>
      <FinishOnboardingProvider handler={onComplete}>
        <OnboardingFlowStack.Navigator
          initialRouteName="OnboardingInit"
          screenOptions={navigatorOptions}
        >
          <OnboardingFlowStack.Screen
            component={OnboardingInitScreen}
            name="OnboardingInit"
          />
          <OnboardingFlowStack.Screen
            component={ProfilePicFormScreen}
            name="ProfilePicForm"
          />
          <OnboardingFlowStack.Screen
            component={NameGenderFormScreen}
            name="NameGenderForm"
          />
          <OnboardingFlowStack.Screen
            component={AgeFormScreen}
            initialParams={initialAgeFormParams}
            name="AgeForm"
          />
          <OnboardingFlowStack.Screen
            component={ProfessionScreen}
            initialParams={initialProfessionParams}
            name="Profession"
          />
          <OnboardingFlowStack.Screen
            component={PhotoUploadScreen}
            name="PhotoUpload"
          />

          <OnboardingFlowStack.Screen
            component={SchmoozerScreen}
            name="Schmoozer"
          />

          <OnboardingFlowStack.Screen
            component={ProfileFormScreen}
            initialParams={{ formFields }}
            name="ProfileForm"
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
