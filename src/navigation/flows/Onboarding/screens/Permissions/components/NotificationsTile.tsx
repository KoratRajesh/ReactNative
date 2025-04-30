import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import Tile from './Tile';

import { useAuth } from '@hooks';

import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { Logger, openNotificationSettings } from '@utils';
import { dimensions } from '@foundation';
import { NotificationIcon } from '@components';

const NotificationsTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);

  const changeNotificationPreference = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken) {
        const status = await NotificationManager.requestPermission();
        if (status === 'DENIED') {
          openNotificationSettings();
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'NotificationsTile.tsx:31',
            payload: {
              isNotificationEnabled: isEnabled,
              authToken: authToken,
            },
          },
        });
        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isEnabled,
        });
      } else {
        openNotificationSettings();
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
          AnalyticsManager.logEvent({
            eventType: EventEnum.FcmRegisterRequest,
            eventName: 'notification register token refresh duplicate call',
            properties: {
              file: 'NotificationsTile.tsx:69',
              payload: {
                isNotificationEnabled: isPermissionGranted,
                authToken: authToken,
              },
            },
          });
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
      icon={<NotificationIcon size={dimensions[5]} />}
      isEnabled={isEnabled}
      title="Notifications"
      onChange={changeNotificationPreference}
    />
  );
};

export default NotificationsTile;
