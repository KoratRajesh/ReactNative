import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';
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

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });
  const queryClient = useQueryClient();

  const { data: userData } = useUserDetailsQuery();
  const profileCompletionPercentage = userData?.profileCompletionPercentage;

  const finishOnboarding = useFinishOnboardingHandler();

  const completeOnboarding = async () => {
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
    finishOnboarding();
    primitiveStorage.set(MetaInfoStorageKeys.OpenEditProfileFirstTime, true);
    Haptics.selectionAsync();
  };

  const onNavigateNext = useCallback(() => {
    if (type === 'match_maker') {
      navigation.navigate('NotificationPermission', { showProgress: true });
    } else {
      userMutation({ onboardingStatus: 'COMPLETED', isOnboarding: true });
      AnalyticsManager.sendAppEventToAdjust(
        AdjustEventTokenEnum.OnboardingCompleted
      );
    }
  }, [navigation, type, userMutation]);

  const onClose = useCallback(() => {
    onNavigateNext();
  }, [onNavigateNext]);

  return (
    <VoiceInputWrapper
      flow={'onboarding'}
      type={type}
      onClose={onClose}
      onNavigateNext={onNavigateNext}
    />
  );
};

export default VoiceInputScreen;
