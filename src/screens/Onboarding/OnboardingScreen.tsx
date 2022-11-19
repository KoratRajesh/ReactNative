import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import { GuidelinesScreen, ProfileFormScreen } from './screens';

import { OnboardingScreenRoutes } from '@routes';

import { OnboardingScreenStackParamList } from '@navigation';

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

const OnboardingScreen = () => {
  return (
    <OnboardingScreenStack.Navigator screenOptions={navigatorOptions}>
      <OnboardingScreenStack.Screen
        component={ProfileFormScreen}
        name={OnboardingScreenRoutes.ProfileForm}
      />
      <OnboardingScreenStack.Screen
        component={GuidelinesScreen}
        name={OnboardingScreenRoutes.Guidelines}
      />
    </OnboardingScreenStack.Navigator>
  );
};

export { OnboardingScreen };
