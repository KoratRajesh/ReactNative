import { useState } from 'react';

import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import type { Gender } from '@types';

const useSelectedGenders = (initialSelectedGenders: Gender[]) => {
  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: userData } = useUserDetailsQuery();
  const [selectedGenders, setSelectedGenders] = useState<Set<Gender>>(
    new Set(initialSelectedGenders)
  );
  const toggleGender = (gender: Gender) => {
    setSelectedGenders((prevSelectedGenders) => {
      const newSelectedGenders = new Set(prevSelectedGenders);
      if (newSelectedGenders.has(gender)) {
        newSelectedGenders.delete(gender);
      } else {
        newSelectedGenders.add(gender);
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPreferences,
          eventName: 'Selected Gender',
          properties: {
            value: JSON.stringify(Array.from(newSelectedGenders)),
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
      }
      return newSelectedGenders;
    });
  };

  return {
    selectedGenders,
    toggleGender,
  };
};

export default useSelectedGenders;
