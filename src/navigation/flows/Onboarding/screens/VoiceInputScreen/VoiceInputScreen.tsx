import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useFinishOnboardingHandler } from '../../providers';
import { colors } from '@foundation';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const { mutateAsync: userMutation, isLoading } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });
  const queryClient = useQueryClient();

  const { data: userData } = useUserDetailsQuery();
  const profileCompletionPercentage = userData?.profileCompletionPercentage;

  const finishOnboarding = useFinishOnboardingHandler();

  const completeOnboarding = async () => {
    console.log('VoiceInputScreen: completeOnboarding started');
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    const isLocationEnabled = await LocationManager.getPermissionStatus();
    const isContactsEnabled = await ContactsManager.getPermissionStatus();
    AnalyticsManager.registerAppsflyerEventForAttribution(
      'Onboarding Completed'
    );
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.InitData(),
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPermissionsScreen,
      eventName: 'Finish Onboarding',
      properties: {
        isNotificationEnabled,
        isContactsEnabled,
        isLocationEnabled,
        profileCompletionPercentage: profileCompletionPercentage,
      },
    });
    console.log('VoiceInputScreen: calling finishOnboarding');
    finishOnboarding();
    primitiveStorage.set(MetaInfoStorageKeys.OpenEditProfileFirstTime, true);
    Haptics.selectionAsync();
  };

  const onNavigateNext = useCallback(() => {
    console.log('VoiceInputScreen: onNavigateNext triggered, type:', type);
    if (type === 'about_me') {
      console.log('VoiceInputScreen: triggering userMutation');
      userMutation({ onboardingStatus: 'COMPLETED', isOnboarding: true });
      AnalyticsManager.sendAppEventToAdjust(
        AdjustEventTokenEnum.OnboardingCompleted
      );
    } else {
      navigation.navigate('NotificationPermission', { showProgress: true });
    }
  }, [navigation, type, userMutation]);

  const onClose = useCallback(() => {
    onNavigateNext();
  }, [onNavigateNext]);

  return (
    <View style={styles.flex1}>
      <VoiceInputWrapper
        flow={'onboarding'}
        type={type}
        onClose={onClose}
        onNavigateNext={onNavigateNext}
      />
      {!!isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={colors.common.white} size="large" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.background.modalBackground,
    justifyContent: 'center',
    zIndex: 999,
  },
});

export default VoiceInputScreen;
