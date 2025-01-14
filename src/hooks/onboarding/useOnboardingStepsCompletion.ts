/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { OnboardStepKey, QueryData } from './types';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { UserProfile } from '@types';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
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
  const quaryKey = QueryKeyGenerator.OnboardingStepsData();
  const { data: userDetails } = useUserDetailsQuery();

  const setSuccessStatus = (key: OnboardStepKey) => {
    const queryData = queryClient.getQueryData<QueryData>(quaryKey);
    const stepIndex = stepsSequence.indexOf(key);
    if (stepIndex === -1) return;
    const updatedStatus = { ...queryData };
    for (let i = 0; i <= stepIndex; i++) {
      updatedStatus[stepsSequence[i]] = true;
    }
    queryClient.setQueryData(quaryKey, updatedStatus);
  };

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
        return { memeSeedItems: userDetails?.memeSeedItems };
      default:
        return null;
    }
  };

  const getFailedKeysWithValues = useCallback(
    (screenKey: OnboardStepKey): Record<OnboardStepKey, any> => {
      const queryData = queryClient.getQueryData<QueryData>(quaryKey);
      const screenIndex = stepsSequence.indexOf(screenKey);
      if (screenIndex === -1 || !queryData)
        return {} as Record<OnboardStepKey, any>;
      const failedKeys = stepsSequence
        .slice(0, screenIndex)
        .filter((key) => !queryData[key]);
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
      return values;
    },
    [quaryKey, userDetails]
  );

  return {
    setSuccessStatus,
    getFailedKeysWithValues,
  };
};

export default useOnboardingStepsCompletion;
