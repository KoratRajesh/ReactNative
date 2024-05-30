import { StrictMode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { PortalProvider } from '@gorhom/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { withIAPContext } from 'react-native-iap';
import { Toast as LocalToast, toastConfig } from '@components';

import App from './src/App';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';

import { QueryProvider, ToastProvider } from '@providers';
import { RealmProvider } from '@realm/react';
import { Message } from '@db/realm/models/Message';
import { Chatroom } from '@db/realm';
import { enableScreens } from 'react-native-screens';
enableScreens();

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

messaging().setBackgroundMessageHandler(
  async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
    console.log('Message handled in the background!', remoteMessage);
  }
);

const AppWithProviders = () => {
  return (
    <QueryProvider>
      <RealmProvider
        closeOnUnmount={false}
        deleteRealmIfMigrationNeeded={__DEV__}
        schema={[Message, Chatroom]}
        schemaVersion={1}
      >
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
      </RealmProvider>
    </QueryProvider>
  );
};

export default registerRootComponent(withIAPContext(AppWithProviders));
