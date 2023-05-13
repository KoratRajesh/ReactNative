import { StrictMode, useEffect } from 'react';
import { LogBox, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { PortalProvider } from '@gorhom/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Navigator } from '@navigation';
import { Show } from '@components';

import { QueryProvider } from '@providers';

import { useAppInitQuery, useInit } from '@hooks';

import { colors } from '@foundation';
import { useUxCam } from '@utils/UxCam';
import { NotificationHandler } from '@utils/notifications/helper';

// TODO: Remove this in production.
if (__DEV__) {
  import('../reactotron.config').then(() =>
    console.log('Reactotron Configured')
  );

  LogBox.ignoreLogs([
    'findNodeHandle is deprecated in StrictMode',
    'findHostInstance_DEPRECATED is deprecated in StrictMode',
    'Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code',
    'Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code',
  ]);
}

// Keep the splash screen visible till we hide it.
SplashScreen.preventAutoHideAsync();

const App = () => {
  useUxCam(); // comment this line if you are working on a simulator.
  const isInitComplete = useInit();
  useAppInitQuery();
  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      SplashScreen.hideAsync();
    }
  }, [isInitComplete]);
  useEffect(() => {
    NotificationHandler();
  }, []);

  return (
    <>
      <StatusBar backgroundColor={colors.transparent} barStyle="dark-content" />
      <Show when={isInitComplete}>
        <Navigator />
      </Show>
    </>
  );
};

const AppWithProviders = () => {
  return (
    <QueryProvider>
      <SafeAreaProvider>
        <KeyboardProvider statusBarTranslucent>
          <PortalProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StrictMode>
                <App />
              </StrictMode>
            </GestureHandlerRootView>
          </PortalProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </QueryProvider>
  );
};

export default registerRootComponent(AppWithProviders);
