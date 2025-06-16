import { useEffect } from 'react';

import type { Props } from './types';
import { MatchPrefInitWrapper } from '@navigation/flows/Common';
import { AnalyticsManager, EventEnum } from '@managers';

const MatchPreferencesInit = ({ navigation }: Props) => {
  const onProceed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPreferences,
      eventName: 'Continue button',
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
