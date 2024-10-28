import { Linking, Platform } from 'react-native';

const openNotificationSettings = () => {
  if (Platform.OS === 'ios') {
    const bundleId = 'com.schmoozeapps.v1';
    return Linking.openURL(`App-Prefs:NOTIFICATIONS_ID&path=${bundleId}`);
  }

  const packageName = 'com.schmoozeapps.schmooze';
  return Linking.sendIntent('android.settings.APP_NOTIFICATION_SETTINGS', [
    {
      key: 'android.provider.extra.APP_PACKAGE',
      value: packageName,
    },
  ]);
};

export default openNotificationSettings;
