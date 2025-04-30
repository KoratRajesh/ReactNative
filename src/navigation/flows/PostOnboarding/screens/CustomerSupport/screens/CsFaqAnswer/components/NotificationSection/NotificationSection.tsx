import { AppState, View } from 'react-native';

import { StyledText, Switch } from '@components';

import styles from '../FaqCta/styles';
import { useEffect, useState } from 'react';
import { useAuth } from '@hooks';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { Logger, openNotificationSettings } from '@utils';

const NotificationSection = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);

  const changeNotificationPreference = async (isEnabled: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Notifications',
    });
    setIsEnabled(isEnabled);

    try {
      const status = await NotificationManager.getPermissionStatus();
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken && status === 'NOT_PROMPTED') {
        await NotificationManager.requestPermission();
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'NotificationSection.tsx:31',
            payload: {
              authToken,
              isNotificationEnabled: isEnabled,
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
              file: 'NotificationSection.tsx:70',
              payload: {
                authToken,
                isNotificationEnabled: isPermissionGranted,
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
    <View style={styles.ctaWrapper}>
      <View style={{ flex: 0.8 }}>
        <StyledText variant="h4">Notifications</StyledText>
        <StyledText style={{ flex: 1 }} variant="b2-m">
          So you know when you get a new match or chat
        </StyledText>
      </View>
      <View style={{ flex: 0.2 }}>
        <Switch
          isSelected={isEnabled}
          onChange={changeNotificationPreference}
        />
      </View>
    </View>
  );
};

export default NotificationSection;
