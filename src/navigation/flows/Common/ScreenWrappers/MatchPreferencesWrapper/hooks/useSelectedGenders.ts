import { useState } from 'react';

import type { Gender } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const useSelectedGenders = (initialSelectedGenders: Gender[]) => {
  const [selectedGenders, setSelectedGenders] = useState<Set<Gender>>(
    new Set(initialSelectedGenders)
  );
  const toggleGender = (gender: Gender) => {
    setSelectedGenders((prevSelectedGenders) => {
      const newSelectedGenders = new Set(prevSelectedGenders);
      if (newSelectedGenders.has(gender)) {
        newSelectedGenders.delete(gender);
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPreferences,
          eventName: 'Selected Gender',
        });
        newSelectedGenders.add(gender);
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
