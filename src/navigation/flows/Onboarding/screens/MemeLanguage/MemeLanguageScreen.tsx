import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';
import { MemeLanguageWrapper } from '@navigation/flows/Common';
import { useInitDataMutation } from '@hooks';
import { useCallback } from 'react';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const navigateToPremissionsScreen = useCallback(() => {
    initData({ memeVibeModalShown: true });
    navigation.navigate('Permissions');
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
