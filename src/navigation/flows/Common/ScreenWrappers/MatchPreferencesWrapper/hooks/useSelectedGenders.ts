import { useState } from 'react';

import type { Gender } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const useSelectedGenders = (initialSelectedGenders: Gender[]) => {
  const [selectedGendersData, setSelectedGendersData] = useState(() => ({
    selectedGenders: new Set<Gender>(initialSelectedGenders),
  }));
  const { selectedGenders } = selectedGendersData;
  const toggleGender = (gender: Gender) => {
    setSelectedGendersData(({ selectedGenders: currSelectedGenders }) => {
      if (currSelectedGenders.has(gender)) {
        currSelectedGenders.delete(gender);
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingPreferences,
          eventName: 'Selected Gender',
        });
        currSelectedGenders.add(gender);
      }

      return { selectedGenders: currSelectedGenders };
    });
  };

  return {
    selectedGenders,
    toggleGender,
  };
};

export default useSelectedGenders;
