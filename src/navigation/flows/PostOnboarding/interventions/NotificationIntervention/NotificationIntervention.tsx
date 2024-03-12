import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useAuth, useRefreshOnScreenFocus } from '@hooks';
import { NotificationManager } from '@managers';
import { Logger } from '@utils';
import FastImage from 'react-native-fast-image';

import { Linking, View } from 'react-native';

const NotificationIntervention = ({ closeSheet }) => {
  const onChange = async () => {
    await Linking.openSettings();
  };

  const authToken = useAuth((auth) => auth.token);

  const updateNotificationPreference = async () => {
    try {
      if (authToken) {
        const status = await NotificationManager.getPermissionStatus();
        const isPermissionGranted = status === 'GRANTED';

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
          color: colors.onyxBlue,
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
