import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { FUEScreen, LoginScreen, OnboardingScreen } from '@screens';

import { useSignInStatus } from './hooks';

import { ScreenRoutes } from '@routes';
import { rootNavigatorOptions } from './config';

import { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={rootNavigatorOptions}>
        {/**
         * Order of screens matter as the screen component specified at the top will be
         * shown initially.
         */}
        {isSignedIn ? (
          <RootStack.Screen
            component={OnboardingScreen}
            name={ScreenRoutes.Onboarding}
          />
        ) : (
          <>
            <RootStack.Screen component={FUEScreen} name={ScreenRoutes.FUE} />
            <RootStack.Screen
              component={LoginScreen}
              name={ScreenRoutes.Login}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export { Navigator };
