import * as SplashScreen from 'expo-splash-screen';

import { Adjust, AdjustConfig, AdjustDeeplink } from 'react-native-adjust';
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
import { Linking } from 'react-native';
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
  AdjustConfig.EnvironmentProduction
);
adjustConfig.setDeferredDeeplinkCallback(function (deeplink) {
  console.log('Deferred deep link URL content: ' + deeplink.deeplink);
});
adjustConfig.setLogLevel(AdjustConfig.LogLevelVerbose);
adjustConfig.enableSendingInBackground();
adjustConfig.enableCostDataInAttribution();

Adjust.initSdk(adjustConfig);
// Adjust.requestAppTrackingAuthorization((status) => {
//   Adjust.getIdfa((idfa) => {
//     console.log('idfa', idfa);
//     Clipboard.setString(idfa);
//   });
// });

Adjust.getIdfv((a) => {
  console.log('idfv', a);
});
const handleDeepLink = (deeplink: { url: string }) => {
  console.log('url', deeplink.url);
  if (deeplink.url.includes('adj')) {
    Adjust.processDeeplink(new AdjustDeeplink(deeplink.url));
  }
};
Linking.addEventListener('url', handleDeepLink);
Linking.getInitialURL().then((url) => {
  if (url) {
    handleDeepLink({ url });
  }
});

Adjust.getAttribution((a) => {
  console.log('attribution', a);
});
Adjust.processAndResolveDeeplink(
  new AdjustDeeplink('url'),
  function (resolvedLink) {
    console.log(`Resolved link = ${resolvedLink}`);
  }
);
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
