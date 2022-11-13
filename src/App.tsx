import { StrictMode } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';

import { ScreenFrame } from '@components';
import { Navigator } from '@navigation';

import { useInit } from '@hooks';

import { colors } from '@foundation';

// Keep the splash screen visible till we hide it.
SplashScreen.preventAutoHideAsync();

const App = () => {
  // Hide the splash screen after the initialization completes.
  useInit({ callback: SplashScreen.hideAsync });

  return (
    <StrictMode>
      <StatusBar translucent backgroundColor={colors.transparent} />
      <SafeAreaProvider>
        <ScreenFrame bgSource={require('@images/common/background.webp')}>
          <Navigator />
        </ScreenFrame>
      </SafeAreaProvider>
    </StrictMode>
  );
};

export default registerRootComponent(App);
