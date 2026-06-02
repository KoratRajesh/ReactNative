import { AnalyticsManager, EventEnum, NotificationManager } from '@managers';
import { ContactsTile, MediaTile, NotificationsTile } from './components';
import {
  Divider,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useEffect, useState } from 'react';

import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDetailsQuery } from '@hooks';

const PermissionsScreen = ({ navigation }: Props) => {
  const { refetch } = useUserDetailsQuery();
  const { bottom } = useSafeAreaInsets();
  useEffect(() => {
    refetch();
  }, [refetch]);

  const [showNotificationTile, setShowNotificationTile] = useState(true);

  useEffect(() => {
    NotificationManager.getPermissionStatus().then((status) => {
      if (status === 'GRANTED') {
        setShowNotificationTile(false);
      } else {
        setShowNotificationTile(true);
      }
    });
  }, []);

  const onPressSchmooze = async () => {
    await NotificationManager.requestPermission();
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPermissionsScreen,
      eventName: 'Continue button',
      properties: {
        whether_asked_notifpermissions: showNotificationTile,
        whether_notifs_allowed: isNotificationEnabled,
      },
    });
    // navigation.navigate('VoiceInput', {
    //   type: 'ideal_match',
    // });
    navigation.navigate('SchmoozeIntro');
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <View style={{ gap: 12 }}>
            <StyledText style={styles.title} variant="h2">
              Get the most out of Schmooze
            </StyledText>
            <StyledText style={styles.description}>
              Permissions required to help Schmooze provide a tailored
              experience
            </StyledText>
          </View>
          <View style={styles.card}>
            <Show when={showNotificationTile}>
              <NotificationsTile />
            </Show>
            <Show when={showNotificationTile}>
              <Divider color={colors.divider.dividerWhiteDiv} />
            </Show>
            <ContactsTile />
            <Divider color={colors.divider.dividerWhiteDiv} />
            <MediaTile />
          </View>
        </View>
      </View>
      <View
        style={[
          styles.buttonWrapper,
          { paddingBottom: bottom + dimensions[4] },
        ]}
      >
        <PrimaryButton label="Get started" onPress={onPressSchmooze} />
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
