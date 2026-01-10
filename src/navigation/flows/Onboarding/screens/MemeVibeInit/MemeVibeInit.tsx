import { useCallback } from 'react';

import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { getAge } from '@utils';
import { OnboardingIntro } from '../../components';
import type { Props } from './types';

const MemeVibeInit = ({ navigation }: Props) => {
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const { data: userData } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;
  const navigateToMemeVibe = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingMemeVibe,
      eventName: 'Continue button',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    navigation.navigate('MemeVibe');
  }, [navigation, userData?.flowName, welcomeData?.onboardingFlowInit]);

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
