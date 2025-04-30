import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useAuth } from '@hooks';
import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { Logger } from '@utils';
import FastImage from 'react-native-fast-image';

import { AppState, Linking, View } from 'react-native';
import { useCallback, useEffect } from 'react';

import { Props } from './types';

const NotificationIntervention = ({
  onPermissionGranted,
  onPermissionSkip,
}: Props) => {
  const onChange = async () => {
    await Linking.openSettings();
  };

  const authToken = useAuth((auth) => auth.token);

  const updateNotificationPreference = useCallback(async () => {
    try {
      if (authToken) {
        const status = await NotificationManager.getPermissionStatus();
        const isPermissionGranted = status === 'GRANTED';
        console.log('isPermissionGranted', isPermissionGranted);

        if (isPermissionGranted) {
          onPermissionGranted();
        } else {
          onPermissionSkip();
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.FcmRegisterRequest,
          eventName: 'notification register token refresh duplicate call',
          properties: {
            file: 'NotificationIntervention.tsx:39',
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
  }, [authToken, onPermissionGranted, onPermissionSkip]);
  const appStateListener = useCallback(
    (currentAppState) => {
      if (currentAppState === 'active') {
        updateNotificationPreference();
      }
    },
    [updateNotificationPreference]
  );

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.NotificationInterventionPrompt,
      eventName: 'Appeared',
    });
    const listener = AppState.addEventListener('change', appStateListener);
    return () => {
      listener.remove();
    };
  }, [appStateListener]);

  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        flexDirection: 'column',
        gap: dimensions[3],
        alignContent: 'center',
        padding: dimensions[5],
        alignItems: 'center',
      }}
    >
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        You are gonna miss out on matches and messages!
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/interventions/notification.webp')}
        style={{
          width: '100%',
          height: 270,
        }}
      />
      <StyledText
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
          marginVertical: 12,
        }}
      >
        Don’t keep ‘em waiting, be prompt and flaunt your green flags 😍
      </StyledText>
      <View
        style={{
          width: '100%',
        }}
      >
        <BaseButton label="Allow Notifications" size="lg" onPress={onChange} />
      </View>
    </View>
  );
};

export default NotificationIntervention;
