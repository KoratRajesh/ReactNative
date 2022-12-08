import { useEffect } from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import {
  MatchPreferencesScreen,
  MemeVibeScreen,
  PermissionsScreen,
  ProfileFormScreen,
  UserDetailsFormFieldAttributes,
} from './screens';

import { useProfileProgress } from './hooks';

import { OnboardingScreenStackParamList } from './types';

const OnboardingScreenStack =
  createNativeStackNavigator<OnboardingScreenStackParamList>();

export const navigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: {
    backgroundColor: 'transparent',
  },
  orientation: 'portrait',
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

const OnboardingScreen = () => {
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
    <OnboardingScreenStack.Navigator
      initialRouteName="ProfileForm"
      screenOptions={navigatorOptions}
    >
      <OnboardingScreenStack.Screen
        component={ProfileFormScreen}
        initialParams={{ formFields }}
        name="ProfileForm"
      />
      <OnboardingScreenStack.Screen
        component={MatchPreferencesScreen}
        name="MatchPreferences"
      />
      <OnboardingScreenStack.Screen
        component={MemeVibeScreen}
        name="MemeVibe"
      />
      <OnboardingScreenStack.Screen
        component={PermissionsScreen}
        name="Permissions"
      />
    </OnboardingScreenStack.Navigator>
  );
};

export { OnboardingScreen };
