import { StrictMode, useEffect } from 'react';
import { LogBox, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { PortalProvider } from '@gorhom/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

import { Navigator } from '@navigation';
import { Show, Toast as LocalToast, toastConfig } from '@components';

import { DatabaseProvider, QueryProvider, ToastProvider } from '@providers';

import { useInit, useUserDetailsQuery } from '@hooks';

import { colors } from '@foundation';
import { NotificationHandler } from '@utils/notifications/helper';

import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { migrations, schema, Message, Chatroom } from '@db';
import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';

// Keep the splash screen visible till we hide it...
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

const adapter = new SQLiteAdapter({
  schema,
  // (You might want to comment it out for development purposes -- see Migrations documentation)
  migrations,
  // (optional database name or file system path)
  // dbName: 'myapp',
  // (recommended option, should work flawlessly out of the box on iOS. On Android,
  // additional installation steps have to be taken - disable if you run into issues...)
  jsi: true /* Platform.OS === 'ios' */,
  // (optional, but you should implement this method)
  onSetUpError: (error) => {
    console.log('database failed to load', error);
    // Database failed to load -- offer the user to reload the app or log out
  },
});

// Then, make a Watermelon database from it!
new Database({
  adapter,
  modelClasses: [
    Message,
    Chatroom,
    // Post, // ⬅️ You'll add Models to Watermelon here
  ],
});

const App = () => {
  const isInitComplete = useInit();

  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      SplashScreen.hideAsync();
    }
  }, [isInitComplete]);
  useEffect(() => {
    NotificationHandler({
      onMessage: (message) => {
        handleMessage(message);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { refetch } = useUserDetailsQuery();
  const handleMessage = (message: FirebaseMessagingTypes.RemoteMessage) => {
    console.log('handleMessage', message);
    if (message.data && message.data['is_profile_verification_complete']) {
      refetch();
    }
  };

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
      <DatabaseProvider>
        <SafeAreaProvider>
          <KeyboardProvider statusBarTranslucent>
            <PortalProvider>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <StrictMode>
                  <ToastProvider toastComponent={LocalToast}>
                    <App />
                    <Toast config={toastConfig} />
                  </ToastProvider>
                </StrictMode>
              </GestureHandlerRootView>
            </PortalProvider>
          </KeyboardProvider>
        </SafeAreaProvider>
      </DatabaseProvider>
    </QueryProvider>
  );
};

export default registerRootComponent(AppWithProviders);
