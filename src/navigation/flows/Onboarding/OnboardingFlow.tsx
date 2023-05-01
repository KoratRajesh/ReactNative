import { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  MatchPreferencesScreen,
  MemeVibeScreen,
  PermissionsScreen,
  ProfileFormScreen,
  UserDetailsFormFieldAttributes,
} from './screens';

import { FinishOnboardingProvider, StartOnboardingProvider } from './providers';

import { useProfileProgress } from './hooks';

import navigatorOptions from '../navigatorOptions';

import type { OnboardingFlowStackParamList, Props } from './types';
import { ToastProvider } from '@providers';
import { Toast } from '@components';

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

const OnboardingFlow = ({ onComplete, onStart }: Props) => {
  const initializeProgress = useProfileProgress((state) => state.initialize);
  useEffect(() => {
    /**
     * 1 for the Profile pic step, then one step each for every field, and the remaining
     * two steps for Match Preferences and Meme Vibe.
     */
    const stepsCount = 1 + formFields.length + 2;

    // TODO: Initialize current step based on the data previously filled by user.
    initializeProgress(0, stepsCount);
  }, [initializeProgress]);

  return (
    <ToastProvider toastComponent={Toast}>
      <FinishOnboardingProvider handler={onComplete}>
        <StartOnboardingProvider handler={onStart}>
          <OnboardingFlowStack.Navigator
            initialRouteName="ProfileForm"
            screenOptions={navigatorOptions}
          >
            <OnboardingFlowStack.Screen
              component={ProfileFormScreen}
              initialParams={{ formFields }}
              name="ProfileForm"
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
              component={PermissionsScreen}
              name="Permissions"
            />
          </OnboardingFlowStack.Navigator>
        </StartOnboardingProvider>
      </FinishOnboardingProvider>
    </ToastProvider>
  );
};

export default OnboardingFlow;
