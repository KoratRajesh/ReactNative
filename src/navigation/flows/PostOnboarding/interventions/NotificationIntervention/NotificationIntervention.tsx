import { StyledText, Switch } from '@components';
import { colors, dimensions } from '@foundation';
import { useAuth, useRefreshOnScreenFocus } from '@hooks';
import { NotificationManager } from '@managers';
import { Logger } from '@utils';
import FastImage from 'react-native-fast-image';
import { useState } from 'react';
import { Linking, View } from 'react-native';

const NotificationIntervention = ({ closeSheet }) => {
  const onChange = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);
    await Linking.openSettings();
  };

  const authToken = useAuth((auth) => auth.token);

  const [isEnabled, setIsEnabled] = useState(false);

  const updateNotificationPreference = async () => {
    try {
      if (authToken) {
        const status = await NotificationManager.getPermissionStatus();
        const isPermissionGranted = status === 'GRANTED';
        setIsEnabled(isPermissionGranted);
        if (isPermissionGranted) {
          setTimeout(() => {
            closeSheet();
          }, 1000);
        }

        await NotificationManager.updatePreferencesOnServer({
          authToken,
          isNotificationEnabled: isPermissionGranted,
        });
      }
    } catch (error) {
      Logger.error({ error });
    }
  };

  useRefreshOnScreenFocus(updateNotificationPreference);

  return (
    <View
      style={{
        backgroundColor: colors.white,
        flexDirection: 'column',
        gap: dimensions[3],
        alignContent: 'center',
        padding: dimensions[5],
        alignItems: 'center',
      }}
    >
      <StyledText variant="h3">Turn Notifications On</StyledText>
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
        }}
      >
        So that you know when you get new matches, and messages 😍
      </StyledText>
      <View
        style={{
          backgroundColor: colors.blueL3,
          flexDirection: 'row',
          alignItems: 'center',
          width: '100%',
          justifyContent: 'space-between',
          padding: dimensions[4],
          borderRadius: dimensions[4],
        }}
      >
        <StyledText variant="b1-m">Notifications are off</StyledText>
        <Switch
          isSelected={isEnabled}
          variant="experimental"
          onChange={onChange}
        />
      </View>
    </View>
  );
};

export default NotificationIntervention;
