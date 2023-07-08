import { StrictMode, useEffect } from 'react';
import { LogBox, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { PortalProvider } from '@gorhom/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Navigator } from '@navigation';
import { Show, Toast } from '@components';

import { QueryProvider, ToastProvider } from '@providers';

import { useInit } from '@hooks';

import { colors } from '@foundation';
import { NotificationHandler } from '@utils/notifications/helper';
// import { RealmContext } from '@db';

// Keep the splash screen visible till we hide it.
SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  import('../reactotron.config').then(() =>
    console.log('Reactotron Configured')
  );

  LogBox.ignoreLogs([
    'Warning: findNodeHandle is deprecated in StrictMode.',
    'findNodeHandle is deprecated in StrictMode',
    'findHostInstance_DEPRECATED is deprecated in StrictMode',
    'Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code',
    'Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code',
  ]);
}
// const { RealmProvider } = RealmContext;
const App = () => {
  const isInitComplete = useInit();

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
      {/* <RealmProvider> */}
      <SafeAreaProvider>
        <KeyboardProvider statusBarTranslucent>
          <PortalProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StrictMode>
                <ToastProvider toastComponent={Toast}>
                  <App />
                </ToastProvider>
              </StrictMode>
            </GestureHandlerRootView>
          </PortalProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
      {/* </RealmProvider> */}
    </QueryProvider>
  );
};

export default registerRootComponent(AppWithProviders);
