import { Adjust, AdjustConfig, AdjustDeeplink } from 'react-native-adjust';
import {
  ChatMessageMedia,
  Chatroom,
  Message,
  NotificationItem,
} from '@db/realm';
import { DevCycleProvider, QueryProvider } from '@providers';

import App from './src/App';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { PortalProvider } from '@gorhom/portal';
import { RealmProvider } from '@realm/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import React, { StrictMode } from 'react';
import Toast from 'react-native-toast-message';
import {
  documentDirectory,
  makeDirectoryAsync,
  getInfoAsync,
} from 'expo-file-system';
import { enableScreens } from 'react-native-screens';
import { getDeviceKey } from '@utils';
import messaging from '@react-native-firebase/messaging';
import { registerRootComponent } from 'expo';
import { toastConfig } from '@components';
import { withIAPContext } from 'react-native-iap';
import { Platform } from 'react-native';

globalThis.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;
enableScreens();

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
  const [realmPath, setRealmPath] = React.useState<string | undefined>(
    undefined
  );
  const [isRealmReady, setIsRealmReady] = React.useState(false);

  React.useEffect(() => {
    const setupRealmPath = async () => {
      if (!documentDirectory) {
        setIsRealmReady(true);
        return;
      }

      try {
        const dirInfo = await getInfoAsync(documentDirectory);

        if (!dirInfo.exists) {
          await makeDirectoryAsync(documentDirectory, { intermediates: true });
          console.log('Created Realm directory:', documentDirectory);
        }

        const finalPath = `${documentDirectory}default.realm`;
        setRealmPath(finalPath);
        console.log('>>realmPath', finalPath);
        setIsRealmReady(true);
      } catch (error) {
        console.error('Failed to setup Realm directory:', error);
        setRealmPath(undefined);
        setIsRealmReady(true);
      }
    };

    setupRealmPath();
  }, []);
  if (!isRealmReady && Platform.OS == 'ios') {
    return null;
  }

  return (
    <DevCycleProvider>
      <QueryProvider>
        <RealmProvider
          closeOnUnmount={false}
          deleteRealmIfMigrationNeeded={__DEV__}
          path={Platform.OS === 'ios' ? realmPath : undefined}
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
