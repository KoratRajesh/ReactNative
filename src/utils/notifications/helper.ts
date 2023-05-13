import messaging from '@react-native-firebase/messaging';
import { primitiveStorage, StorageKeys } from '@storage';

export async function requestUserPermission() {
  const authStatus = await messaging().requestPermission({
    sound: false,
    announcement: true,
  });
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
  }
}
const getFCMToken = async () => {
  const fcmToken = primitiveStorage.getString(StorageKeys.FCMToken) ?? null;
  console.log({ fcmToken });
  if (!fcmToken) {
    const fcmToken = await messaging().getToken();
    console.log({ fcmToken });
    primitiveStorage.set(StorageKeys.FCMToken, fcmToken);
  }
};

export const NotificationHandler = async () => {
  // Assume a message-notification contains a "type" property in the data payload of the screen to open
  getFCMToken();
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log(
      'Notification caused app to open from background state:',
      remoteMessage.notification
    );
    //   navigation.navigate(remoteMessage.data.type);
  });

  // Check whether an initial notification is available
  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log(
          'Notification caused app to open from quit state:',
          remoteMessage.notification
        );
        console.log(remoteMessage); // e.g. "Settings"
      }
    });

  messaging().onMessage(async (remoteMessage) => {
    console.log('foreground', remoteMessage);
  });

  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('Message handled in the background!', remoteMessage);
  });
};
