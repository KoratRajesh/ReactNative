import { useEffect } from 'react';

import type { Props } from './types';
import { MatchPrefInitWrapper } from '@navigation/flows/Common';

const MatchPreferencesInit = ({ navigation }: Props) => {
  const onProceed = () => navigation.navigate('MatchPreferences');

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return <MatchPrefInitWrapper onProceed={onProceed} />;
};

export default MatchPreferencesInit;
