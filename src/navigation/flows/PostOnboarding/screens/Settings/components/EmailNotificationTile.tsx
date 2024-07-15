import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import Tile from './Tile';

import { useAuth } from '@hooks';

import { NotificationManager } from '@managers';
import { Logger } from '@utils';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const EmailNotificationTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);

  const changeNotificationPreference = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      const status = await NotificationManager.getPermissionStatus();
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken && status === 'NOT_PROMPTED') {
        await NotificationManager.requestPermission();
        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isEnabled,
        });
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      // Revert back to previous state if the operation fails.
      setIsEnabled((isNotificationEnabled) => !isNotificationEnabled);
      Logger.error({ error });
    }
  };

  /**
   * This runs after the screen is rendered first time as well as when the screen comes
   * back from Mobile "Settings" app. This gets us the initial state of permissions as
   * well as the state after the user returns back from "Settings" app.
   */
  useEffect(() => {
    const updateNotificationPreference = async () => {
      try {
        if (authToken) {
          const status = await NotificationManager.getPermissionStatus();
          const isPermissionGranted = status === 'GRANTED';

          setIsEnabled(isPermissionGranted);

          await NotificationManager.updatePreferencesOnServer({
            authToken,
            isNotificationEnabled: isPermissionGranted,
          });
        }
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateNotificationPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateNotificationPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);

  return (
    <Tile
      description="So you know when you get a new match or chat"
      isEnabled={isEnabled}
      title="Email Notifications"
      icon={
        <FastImage
          source={require('@images/common/mail.webp')}
          style={styles.mail}
        />
      }
      onChange={changeNotificationPreference}
    />
  );
};

export default EmailNotificationTile;
