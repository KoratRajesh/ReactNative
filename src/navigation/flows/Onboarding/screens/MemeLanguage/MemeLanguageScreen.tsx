import { useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MemeLanguageWrapper } from '@navigation/flows/Common';
import { useCallback } from 'react';
import type { Props } from './types';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const navigateToPremissionsScreen = useCallback(() => {
    initData({ memeVibeModalShown: true });
    navigation.navigate('OnboardingLocation');
  }, [initData, navigation]);

  const onMutateSuccess = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingCompleted,
      eventName: 'Signed up',
    });
    navigateToPremissionsScreen();
    // navigation.navigate('MemePreferenceResults');
  };
  return (
    <MemeLanguageWrapper flow="onboarding" onMutateSuccess={onMutateSuccess} />
  );
};

export default MemeLanguageScreen;
