import { DATABASE_NAME, initializeDatabase } from '@db/sqllite';
import { PortalProvider } from '@gorhom/portal';
import { DevCycleProvider, QueryProvider } from '@providers';
import { SQLiteProvider } from 'expo-sqlite';
import { StrictMode } from 'react';
import { Adjust, AdjustConfig, AdjustDeeplink } from 'react-native-adjust';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import App from './src/App';
// import { documentDirectory } from 'expo-file-system';
import { toastConfig } from '@components';
import messaging from '@react-native-firebase/messaging';
import { getDeviceKey } from '@utils';
import { registerRootComponent } from 'expo';
import { withIAPContext } from 'react-native-iap';
import { enableScreens } from 'react-native-screens';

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
        <SQLiteProvider
          databaseName={DATABASE_NAME}
          options={{ enableChangeListener: true }}
          onInit={initializeDatabase}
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
        </SQLiteProvider>
      </QueryProvider>
    </DevCycleProvider>
  );
};

export default registerRootComponent(withIAPContext(AppWithProviders));
