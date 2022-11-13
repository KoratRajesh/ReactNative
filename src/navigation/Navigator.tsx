import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { FUEScreen, LoginScreen } from '@screens';

import { useSignInStatus } from './hooks';

import { ScreenRoutes } from './routes';
import { rootNavigatorOptions } from './config';

const RootStack = createNativeStackNavigator();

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
            component={FUEScreen}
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
