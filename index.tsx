import {
  ChatMessageMedia,
  Chatroom,
  Message,
  NotificationItem,
} from '@db/realm';
import { DevCycleProvider, QueryProvider } from '@providers';
import { Adjust, AdjustConfig, AdjustDeeplink } from 'react-native-adjust';

import { PortalProvider } from '@gorhom/portal';
import { RealmProvider } from '@realm/react';
import { StrictMode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import App from './src/App';
// import { documentDirectory } from 'expo-file-system';
import { toastConfig } from '@components';
import FastImage from '@d11/react-native-fast-image';
import messaging from '@react-native-firebase/messaging';
import { getDeviceKey } from '@utils';
import { registerRootComponent } from 'expo';
import { withIAPContext } from 'react-native-iap';
import { enableScreens } from 'react-native-screens';

FastImage.clearMemoryCache();
FastImage.clearDiskCache();
globalThis.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;
enableScreens();
if (!__DEV__) {
  console.log = () => {};
  console.error = () => {};
  console.warn = () => {};
  console.info = () => {};
  console.debug = () => {};
  console.trace = () => {};
  console.dir = () => {};
}

const onMessageReceived = async () => {
  //
};
const initSdk = async () => {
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
  const deviceKey = await getDeviceKey();
  adjustConfig.setExternalDeviceId(deviceKey.deviceKey);
  adjustConfig.setFbAppId('922657225589577');
  Adjust.initSdk(adjustConfig);
};

initSdk();
// Adjust.requestAppTrackingAuthorization((status) => {
//   Adjust.getIdfa((idfa) => {
//     console.log('idfa', idfa);
//     Clipboard.setString(idfa);
//   });
// });

Adjust.getIdfv((a) => {
  console.log('idfv', a);
});

Adjust.processAndResolveDeeplink(
  new AdjustDeeplink('url'),
  function (resolvedLink) {
    console.log(`Resolved link = ${resolvedLink}`);
  }
);
messaging().setBackgroundMessageHandler(onMessageReceived);

const AppWithProviders = () => {
  // const realmPath = documentDirectory
  //   ? `${documentDirectory}default.realm`
  //   : undefined;

  return (
    <DevCycleProvider>
      <QueryProvider>
        <RealmProvider
          closeOnUnmount={false}
          deleteRealmIfMigrationNeeded={__DEV__}
          // path={realmPath}
          schema={[Message, Chatroom, ChatMessageMedia, NotificationItem]}
          schemaVersion={3}
        >
          <SafeAreaProvider>
            <KeyboardProvider statusBarTranslucent>
              <PortalProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <StrictMode>
                    <App />
                    <Toast config={toastConfig} />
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
