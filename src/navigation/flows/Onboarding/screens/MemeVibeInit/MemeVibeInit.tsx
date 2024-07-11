import { useCallback } from 'react';

import type { Props } from './types';
import { OnboardingIntro } from '../../components';

const MemeVibeInit = ({ navigation }: Props) => {
  const navigateToMemeVibe = useCallback(() => {
    navigation.navigate('MemeVibe');
  }, [navigation]);

  return (
    <OnboardingIntro
      imageType="meme_preference"
      isLoading={false}
      text="Select your meme vibe for match recommendations"
      onPress={navigateToMemeVibe}
    />
  );
};

export default MemeVibeInit;
