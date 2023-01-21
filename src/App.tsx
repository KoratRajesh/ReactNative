import { StrictMode, useEffect } from 'react';
import { LogBox, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { PortalProvider } from '@gorhom/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ScreenFrame } from '@components';
import { Navigator } from '@navigation';
import { QueryProvider } from '@providers';

import { useInit } from '@hooks';

import { colors } from '@foundation';

// TODO: Remove this in production.
LogBox.ignoreLogs([
  'findNodeHandle is deprecated in StrictMode',
  'Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code',
  'Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code',
]);

// Keep the splash screen visible till we hide it.
SplashScreen.preventAutoHideAsync();

const App = () => {
  const isInitComplete = useInit();

  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      SplashScreen.hideAsync();
    }
  }, [isInitComplete]);

  if (!isInitComplete) {
    return null;
  }

  return (
    <StrictMode>
      <StatusBar backgroundColor={colors.transparent} />
      {/**
       * TODO: Change background doodle image.
       *
       * {@link https://www.figma.com/file/YjrGkfSrjzMmevzSlIDp7D/%F0%9F%8F%9D%EF%B8%8F-Oasis-Design-system?node-id=855%3A4012&t=gVupCYkKnt23Y0hb-0}
       *
       * The above background image is not repeating the pattern. To use this, either the
       * full resolution image needs to be used (which will increase the app size) or ask
       * the design team to make it repeatable (so that the smallest portion can be saved)
       */}
      <ScreenFrame bgSource={require('@images/common/background.webp')}>
        <Navigator />
      </ScreenFrame>
    </StrictMode>
  );
};

const AppWithProviders = () => {
  return (
    <QueryProvider>
      <SafeAreaProvider>
        <KeyboardProvider statusBarTranslucent>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <PortalProvider>
              <App />
            </PortalProvider>
          </GestureHandlerRootView>
        </KeyboardProvider>
      </SafeAreaProvider>
    </QueryProvider>
  );
};

export default registerRootComponent(AppWithProviders);
