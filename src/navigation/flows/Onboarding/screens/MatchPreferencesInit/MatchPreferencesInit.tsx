import { useEffect } from 'react';

import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MatchPrefInitWrapper } from '@navigation/flows/Common';
import type { Props } from './types';

const MatchPreferencesInit = ({ navigation }: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  const onProceed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPreferences,
      eventName: 'Continue button',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    navigation.navigate('MatchPreferences');
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return <MatchPrefInitWrapper onProceed={onProceed} />;
};

export default MatchPreferencesInit;
