/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';
import { OnboardStepKey, OnboardStepStatus } from './types';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { UserProfile } from '@types';

const stepsSequence: OnboardStepKey[] = [
  'firstName',
  'gender',
  'dob',
  'occupationalStatus',
  'photos',
  'watchlist',
  'artists',
  'matchPreferences',
  'datingIntentions',
  'memeVibe',
  'memeLanguage',
];

const useOnboardingStepsCompletion = () => {
  const { data: userDetails } = useUserDetailsQuery();
  const [status, setStatus] = useState<OnboardStepStatus>(
    Object.fromEntries(
      stepsSequence.map((key) => [key, false])
    ) as OnboardStepStatus
  );

  const setSuccessStatus = useCallback((key: OnboardStepKey) => {
    setStatus((prev) => ({ ...prev, [key]: true }));
  }, []);

  const processSpecialKeys = (
    key: OnboardStepKey,
    value: any,
    userDetails?: UserProfile
  ): any => {
    switch (key) {
      case 'occupationalStatus':
        return value === 'studying'
          ? userDetails?.school
            ? { school: userDetails.school }
            : {}
          : userDetails?.work
          ? { work: userDetails.work }
          : {};
      case 'watchlist':
        return {
          entities: (userDetails?.watchlist ?? []).map((item) => ({
            externalId: item.externalId,
            type: item.type,
          })),
          externalSource: userDetails?.watchlist?.[0]?.externalSource,
        };
      case 'artists':
        return {
          externalIds: (userDetails?.artists ?? []).map(
            (artist) => artist.externalId
          ),
          externalSource: userDetails?.artists?.[0]?.externalSource,
        };
      case 'matchPreferences':
        return {
          matchWithGenders: userDetails?.matchWithGenders,
          matchWithMaxAge: userDetails?.matchWithMaxAge,
          matchWithMinAge: userDetails?.matchWithMinAge,
        };
      case 'memeVibe':
        return { memeSeedItems: userDetails?.memeSeeds };
      default:
        return null;
    }
  };

  const getFailedKeysWithValues = useCallback(
    (screenKey: OnboardStepKey): Record<OnboardStepKey, any> => {
      const screenIndex = stepsSequence.indexOf(screenKey);
      if (screenIndex === -1) return {} as Record<OnboardStepKey, any>;
      const failedKeys = stepsSequence
        .slice(0, screenIndex)
        .filter((key) => !status[key]);
      const values: Record<OnboardStepKey, any> = {} as Record<
        OnboardStepKey,
        any
      >;
      failedKeys.forEach((key) => {
        const value = userDetails?.[key];
        if (value !== null) {
          values[key] = value;
        }
        const specialValue = processSpecialKeys(key, value, userDetails);
        if (specialValue) {
          if (key === 'watchlist' || key === 'artists') {
            values[key] = specialValue;
          } else {
            Object.entries(specialValue).forEach(([subKey, subValue]) => {
              values[subKey as OnboardStepKey] = subValue;
            });
          }
        }
      });
      console.log('======>>>>> ', JSON.stringify(values));
      return values;
    },
    [status, userDetails]
  );

  return {
    setSuccessStatus,
    getFailedKeysWithValues,
  };
};

export default useOnboardingStepsCompletion;
