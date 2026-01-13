import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { AppState, Linking, View } from 'react-native';
import { BellIcon, PrimaryButton, StyledText } from '@components';
import { useAuth, useUserDetailsQuery } from '@hooks';
import { useCallback, useEffect } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Logger } from '@utils';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

const NotificationIntervention = ({
  onPermissionGranted,
  onPermissionSkip,
}: Props) => {
  const onChange = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.NotificationInterventionPrompt,
      eventName: 'Allow Notifications Clicked',
      properties: {
        onboarding_mode: userData?.flowName,
      },
    });
    await Linking.openSettings();
  };

  const { data: userData } = useUserDetailsQuery();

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
          eventName: 'notification register token refresh call',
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
      properties: {
        onboarding_mode: userData?.flowName,
      },
    });
    const listener = AppState.addEventListener('change', appStateListener);
    return () => {
      listener.remove();
    };
  }, [appStateListener, userData?.flowName]);

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.headerTetx} variant="h3">
        Don’t miss out on matches & messages! Turn on notification
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/interventions/notification.webp')}
        style={styles.image}
      />
      <View style={styles.buttonWrap}>
        <PrimaryButton
          icon={<BellIcon color={colors.common.white} size={16} />}
          label="Allow Notifications"
          size="xl"
          onPress={onChange}
        />
      </View>
    </View>
  );
};

export default NotificationIntervention;
