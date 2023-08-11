import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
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
  if (!fcmToken) {
    const fcmToken = await messaging().getToken();
    primitiveStorage.set(StorageKeys.FCMToken, fcmToken);
  }
};

export const NotificationHandler = async ({
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
}: {
  onMessage: (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => void;
  onNotificationOpenedApp: (
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) => void;
  getInitialNotification: (
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) => void;
}) => {
  // Assume a message-notification contains a "type" property in the data payload of the screen to open
  getFCMToken();
  messaging().onNotificationOpenedApp((remoteMessage) => {
    // console.log(
    //   'Notification caused app to open from background state:',
    //   remoteMessage
    // );
    onNotificationOpenedApp(remoteMessage);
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
        getInitialNotification(remoteMessage);
      }
    });

  messaging().onMessage(async (remoteMessage) => {
    onMessage(remoteMessage);
    console.log('foreground', remoteMessage);
  });

  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('Message handled in the background!', remoteMessage);
  });
};
