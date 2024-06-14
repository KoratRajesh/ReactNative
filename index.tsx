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
import notifee from '@notifee/react-native';
import App from './src/App';
import messaging from // FirebaseMessagingTypes,
'@react-native-firebase/messaging';

import { QueryProvider, ToastProvider } from '@providers';
import { RealmProvider } from '@realm/react';
import { Message } from '@db/realm/models/Message';
import { Chatroom } from '@db/realm';
import { enableScreens } from 'react-native-screens';
enableScreens();

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

const onMessageReceived = async () => {
  console.log('hello');
  notifee.displayNotification({
    title: 'Media uploaded',
    body: 'Your media has been successfully uploaded',
    // ios: {
    //   attachments: [
    //     {
    //       // iOS resource
    //       url: 'local-image.png',
    //       thumbnailHidden: true,
    //     },
    //     {
    //       // Local file path.
    //       url: '/Path/on/device/to/local/file.mp4',
    //       thumbnailTime: 3, // optional
    //     },
    //     {
    //       // React Native asset.
    //       url: require('./assets/my-image.gif'),
    //     },
    //     {
    //       // Remote image
    //       url: 'https://my-cdn.com/images/123456.png',
    //     },
    //   ],
    // },
  });
};

messaging().setBackgroundMessageHandler(onMessageReceived);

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
