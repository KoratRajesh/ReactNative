import { useInitDataMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MemeLanguageWrapper } from '@navigation/flows/Common';
import { useCallback } from 'react';
import { config } from '../../NavigationConfig';
import type { Props } from './types';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const { data: userData } = useUserDetailsQuery();
  const flowName = userData?.flowName;
  const navigateToPremissionsScreen = useCallback(() => {
    initData({ memeVibeModalShown: true });

    navigation.navigate(config.MemeLanguage[flowName as string].screen);
  }, [flowName, initData, navigation]);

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
