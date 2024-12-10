import * as SplashScreen from 'expo-splash-screen';

import { Adjust, AdjustConfig } from 'react-native-adjust';
import {
  ChatMessageMedia,
  Chatroom,
  Message,
  NotificationItem,
} from '@db/realm';
import { DevCycleProvider, QueryProvider, ToastProvider } from '@providers';
import { Toast as LocalToast, toastConfig } from '@components';

import App from './src/App';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { PortalProvider } from '@gorhom/portal';
import { RealmProvider } from '@realm/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StrictMode } from 'react';
import Toast from 'react-native-toast-message';
import { enableScreens } from 'react-native-screens';
import messaging from '@react-native-firebase/messaging'; // FirebaseMessagingTypes,
import { registerRootComponent } from 'expo';
import { withIAPContext } from 'react-native-iap';

enableScreens();

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

const onMessageReceived = async () => {
  //
};
const adjustConfig = new AdjustConfig(
  '32n6bnuqwvb4',
  AdjustConfig.EnvironmentSandbox
);
adjustConfig.enableSendingInBackground();
adjustConfig.enableCostDataInAttribution();
Adjust.initSdk(adjustConfig);

Adjust.getAttribution((a) => {
  console.log('attribution', a);
});
messaging().setBackgroundMessageHandler(onMessageReceived);

const AppWithProviders = () => {
  return (
    <DevCycleProvider>
      <QueryProvider>
        <RealmProvider
          closeOnUnmount={false}
          deleteRealmIfMigrationNeeded={__DEV__}
          schema={[Message, Chatroom, ChatMessageMedia, NotificationItem]}
          schemaVersion={3}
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
    </DevCycleProvider>
  );
};

export default registerRootComponent(withIAPContext(AppWithProviders));
