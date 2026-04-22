import { Platform } from 'react-native';
import { StorageKeys, primitiveStorage } from '@storage';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';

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
  if (Platform.OS === 'ios') {
    const apnsToken = await messaging().getAPNSToken();
    if (!apnsToken) return;
  }
  const fcmToken = primitiveStorage.getString(StorageKeys.FCMToken) ?? null;
  if (!fcmToken) {
    const token = await messaging().getToken();
    primitiveStorage.set(StorageKeys.FCMToken, token);
  }
};

export const NotificationHandler = ({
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
  const unsubscribe = messaging().onNotificationOpenedApp((remoteMessage) => {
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
        getInitialNotification(remoteMessage);
      }
    });

  const unsubscribeOnMessage = messaging().onMessage(async (remoteMessage) => {
    onMessage(remoteMessage);
  });

  return {
    unsubscribe,

    unsubscribeOnMessage,
  };
};
