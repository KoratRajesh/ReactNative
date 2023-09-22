import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  BaseButton,
  InnerShadowView,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { ContactsTile, MediaTile, NotificationsTile } from './components';

import { useFinishOnboardingHandler } from '../../providers';
import {
  ContactsManager,
  LocationManager,
  NotificationManager,
} from '@managers';

import styles from './styles';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const PermissionsScreen = () => {
  const { bottom } = useSafeAreaInsets();

  const { refetch } = useUserDetailsQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const finishOnboarding = useFinishOnboardingHandler();

  const onPressSchmooze = async () => {
    AnalyticsManager.registerAppsflyerEventForAttribution(
      'Onboarding Completed'
    );
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    const isLocationEnabled = await LocationManager.getPermissionStatus();
    const isContactsEnabled = await ContactsManager.getPermissionStatus();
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

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <OutlinedText shadowVariant="lg" style={styles.title} variant="h2-pro">
          Get the most out of{'\n'}Schmooze
        </OutlinedText>
        <StyledText style={styles.description} variant="b1-m">
          Allow access to your data to help Schmooze provide a tailored
          experience
        </StyledText>

        {/* Wrapper to occupy the remaining screen space */}
        <View style={styles.innerWrapper}>
          <InnerShadowView style={styles.card}>
            <NotificationsTile />
            <View style={styles.divider} />
            <ContactsTile />
            <View style={styles.divider} />
            <MediaTile />
          </InnerShadowView>

          <BaseButton label="Start Schmoozing" onPress={onPressSchmooze} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
