import { useEffect } from 'react';

import type { Props } from './types';
import { MemevibeWrapper } from '@navigation/flows/Common';

const MemeVibeScreen = ({ navigation }: Props) => {
  const navigateToLanguageScreen = () => {
    navigation.navigate('MemeLanguage');
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <MemevibeWrapper
      hideLoading
      flow="onboarding"
      navigateToLanguageScreen={navigateToLanguageScreen}
    />
  );
};

export default MemeVibeScreen;
