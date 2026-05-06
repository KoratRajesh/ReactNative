import './src/otel'; // Initialize OpenTelemetry SDK as early as possible
import { registerCrashHandlers, startAppLifecycleTracking } from './src/otel';
import { startFrameMetricsTracking } from './src/utils/frameMetrics';
registerCrashHandlers();
startAppLifecycleTracking();
startFrameMetricsTracking();
import { Adjust, AdjustConfig, AdjustDeeplink } from 'react-native-adjust';
import {
  ChatMessageMedia,
  Chatroom,
  Message,
  NotificationItem,
} from '@db/realm';

import App from './src/App';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
// import { Limelight } from '@getlimelight/sdk';
import { PortalProvider } from '@gorhom/portal';
import { QueryProvider } from '@providers';
import { RealmProvider } from '@realm/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StrictMode } from 'react';
import Toast from 'react-native-toast-message';
import { enableScreens } from 'react-native-screens';
import { getDeviceKey } from '@utils';
import messaging from '@react-native-firebase/messaging';
import { registerRootComponent } from 'expo';
// import { documentDirectory } from 'expo-file-system';
import { OtelErrorBoundary, toastConfig } from '@components';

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

// if (__DEV__) {
//   Limelight.connect({
//     enabled: __DEV__,
//     enableNetworkInspector: __DEV__,
//     serverUrl: 'ws://10.20.1.59:8484/limelight',
//   });
// }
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

// Defer SDK init so it doesn't compete with Realm + React Native bridge
// startup for native memory on low-RAM devices (reduces libc SIGABRT on start).
setTimeout(initSdk, 0);
// Adjust.requestAppTrackingAuthorization((status) => {
//   Adjust.getIdfa((idfa) => {
//     console.log('idfa', idfa);
//     Clipboard.setString(idfa);
//   });
// });

setTimeout(() => {
  Adjust.getIdfv((a) => {
    console.log('idfv', a);
  });

  Adjust.processAndResolveDeeplink(
    new AdjustDeeplink('url'),
    function (resolvedLink) {
      console.log(`Resolved link = ${resolvedLink}`);
    }
  );
}, 0);
messaging().setBackgroundMessageHandler(onMessageReceived);

const AppWithProviders = () => {
  // const realmPath = documentDirectory
  //   ? `${documentDirectory}default.realm`
  //   : undefined;

  return (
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
                <OtelErrorBoundary>
                  <StrictMode>
                    <App />
                    <Toast config={toastConfig} />
                  </StrictMode>
                </OtelErrorBoundary>
              </GestureHandlerRootView>
            </PortalProvider>
          </KeyboardProvider>
        </SafeAreaProvider>
      </RealmProvider>
    </QueryProvider>
  );
};

export default registerRootComponent(AppWithProviders);
