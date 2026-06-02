import { useEffect } from 'react';

import { MemevibeWrapper } from '@navigation/flows/Common';
import type { Props } from './types';

const MemeVibeScreen = ({ navigation }: Props) => {
  const navigateToLanguageScreen = () => {
    // navigation.navigate('MemeLanguage');
    navigation.navigate('Prompts');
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
