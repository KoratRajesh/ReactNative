import { useCallback } from 'react';

import type { Props } from './types';
import { OnboardingIntro } from '../../components';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeVibeInit = ({ navigation }: Props) => {
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;
  const navigateToMemeVibe = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingMemeVibe,
      eventName: 'Continue button',
    });
    navigation.navigate('MemeVibe');
  }, [navigation]);

  return (
    <OnboardingIntro
      imageType="meme_preference"
      isLoading={false}
      text={`Select your meme vibe for ${
        isUnderage ? 'BFF' : 'match'
      } recommendations`}
      onPress={navigateToMemeVibe}
    />
  );
};

export default MemeVibeInit;
