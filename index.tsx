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
import notifee, { AndroidStyle } from '@notifee/react-native';
import App from './src/App';
import messaging from '@react-native-firebase/messaging'; // FirebaseMessagingTypes,

import { QueryProvider, ToastProvider } from '@providers';
import { RealmProvider } from '@realm/react';
import { Message } from '@db/realm/models/Message';
import { Chatroom } from '@db/realm';
import { enableScreens } from 'react-native-screens';
enableScreens();

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

notifee.onBackgroundEvent(async () => {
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
});

const onMessageReceived = async () => {
  console.log('hello for background');
  notifee.displayNotification({
    title:
      '<p style="color: #4caf50;"><b>Styled HTMLTitle</span></p></b></p> &#128576;',
    body: 'The <p style="text-decoration: line-through">body can</p> also be <p style="color: #ffffff; background-color: #9c27b0"><i>styled too</i></p> &#127881;!',
    android: {
      channelId: 'chat',
      color: '#E8210C',
      style: {
        type: AndroidStyle.BIGPICTURE,
        picture:
          'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7ea4037e-adb8-4d26-afd8-15889213eff1.jpg',
      },
      actions: [
        {
          title: '<b>Dance</b> &#128111;',
          pressAction: { id: 'dance' },
        },
        {
          title: '<p style="color: #f44336;"><b>Cry</b> &#128557;</p>',
          pressAction: { id: 'cry' },
        },
      ],
      largeIcon:
        'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7ea4037e-adb8-4d26-afd8-15889213eff1.jpg',
    },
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
