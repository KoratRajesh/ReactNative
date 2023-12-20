import { useEffect } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BaseButton, Divider, ScreenFrame, StyledText } from '@components';
import { ContactsTile, NotificationsTile, MediaTile } from './components';

import { useFinishOnboardingHandler } from '../../providers';
import {
  ContactsManager,
  LocationManager,
  NotificationManager,
} from '@managers';

import styles from './styles';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Props } from './types';
import { colors } from '@foundation';

const PermissionsScreen = ({ navigation }: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { refetch } = useUserDetailsQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const finishOnboarding = useFinishOnboardingHandler();

  const completeOnboarding = async () => {
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    const isLocationEnabled = await LocationManager.getPermissionStatus();
    const isContactsEnabled = await ContactsManager.getPermissionStatus();
    AnalyticsManager.registerAppsflyerEventForAttribution(
      'Onboarding Completed'
    );
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPermissionsScreen,
      eventName: 'Finish Onboarding',
      properties: {
        isNotificationEnabled,
        isContactsEnabled,
        isLocationEnabled,
      },
    });
    finishOnboarding();
    Haptics.selectionAsync();
  };

  const onPressSchmooze = async () => {
    if (!config?.memeFUEShown) {
      navigation.navigate('MemeSwipeFUE');
    } else {
      completeOnboarding();
    }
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
              Allow access to your data to help Schmooze provide a tailored
              experience
            </StyledText>
          </View>
          <View style={styles.card}>
            <NotificationsTile />
            <Divider color={colors.dividerBlue} />
            <ContactsTile />
            <Divider color={colors.dividerBlue} />
            <MediaTile />
          </View>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          label="Start Schmoozing"
          size="lg"
          onPress={onPressSchmooze}
        />
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
