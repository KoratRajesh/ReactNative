import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { Tile } from './Tile';

import { useAuth } from '@hooks';

import { NotificationManager } from '@managers';
import { Logger } from '@utils';

const NotificationsTile = () => {
  const authToken = useAuth((auth) => auth.token);
  const [isEnabled, setIsEnabled] = useState(false);

  const enableNotification = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled) {
        await NotificationManager.requestPermission();
      }

      await NotificationManager.updatePreferencesOnServer({
        authToken,
        isNotificationEnabled: isEnabled,
      });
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
        const status = await NotificationManager.getPermissionStatus();
        const isPermissionGranted = status === 'GRANTED';

        setIsEnabled(isPermissionGranted);

        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isPermissionGranted,
        });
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
      description="So you know when you get a new match or chat."
      isEnabled={isEnabled}
      title="Notifications"
      onChange={enableNotification}
    />
  );
};

export { NotificationsTile };
