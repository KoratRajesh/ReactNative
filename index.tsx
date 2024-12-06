import * as SplashScreen from 'expo-splash-screen';

import {
  ChatMessageMedia,
  Chatroom,
  Message,
  NotificationItem,
} from '@db/realm';
import { DevCycleProvider, QueryProvider, ToastProvider } from '@providers';
import { Toast as LocalToast, toastConfig } from '@components';

import { ABTestingManager } from '@managers';
import App from './src/App';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { GrowthBookProvider } from '@growthbook/growthbook-react';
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

messaging().setBackgroundMessageHandler(onMessageReceived);

ABTestingManager.init();
const AppWithProviders = () => {
  return (
    <DevCycleProvider>
      <GrowthBookProvider growthbook={ABTestingManager.growthbook}>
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
      </GrowthBookProvider>
    </DevCycleProvider>
  );
};

export default registerRootComponent(withIAPContext(AppWithProviders));
