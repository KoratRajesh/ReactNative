/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { OnboardingInputData, OnboardStepKey, QueryData } from './types';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { UserProfile } from '@types';
// import { queryClient } from '@providers';
// import { QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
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
  // const quaryKey = QueryKeyGenerator.OnboardingStepsData();
  const { data: userDetails } = useUserDetailsQuery();

  const storeStepStatusLocally = (
    key: OnboardStepKey,
    data: OnboardingInputData
  ) => {
    const onboardSteps = primitiveStorage.getString(
      MetaInfoStorageKeys.OnboardingStepsInfo
    );
    const onboardStepsJson = onboardSteps ? JSON.parse(onboardSteps) : {};
    const updatedStatus = { ...onboardStepsJson };
    updatedStatus[key] = false;
    primitiveStorage.set(
      MetaInfoStorageKeys.OnboardingStepsInfo,
      JSON.stringify(updatedStatus)
    );
    const onboardData = primitiveStorage.getString(
      MetaInfoStorageKeys.OnboardingUserInfo
    );
    const onboardUserInfoJson = onboardData ? JSON.parse(onboardData) : {};
    const updatedData = { ...onboardUserInfoJson, ...data };
    primitiveStorage.set(
      MetaInfoStorageKeys.OnboardingUserInfo,
      JSON.stringify(updatedData)
    );
  };

  const setSuccessStatus = (key: OnboardStepKey) => {
    const storedSteps = primitiveStorage.getString(
      MetaInfoStorageKeys.OnboardingStepsInfo
    );
    const onboardStepsJson: QueryData = storedSteps
      ? JSON.parse(storedSteps)
      : {};
    // const queryData = queryClient.getQueryData<QueryData>(quaryKey);
    // const stepIndex = stepsSequence.indexOf(key);
    // if (stepIndex === -1) return;
    const updatedStatus = { ...onboardStepsJson };
    // for (let i = 0; i <= stepIndex; i++) {
    //   updatedStatus[stepsSequence[i]] = true;
    // }
    updatedStatus[key] = true;

    // Store updated success status
    primitiveStorage.set(
      MetaInfoStorageKeys.OnboardingStepsInfo,
      JSON.stringify(updatedStatus)
    );
    // queryClient.setQueryData(quaryKey, updatedStatus);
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
      // const queryData = queryClient.getQueryData<QueryData>(quaryKey);
      const storedSteps = primitiveStorage.getString(
        MetaInfoStorageKeys.OnboardingStepsInfo
      );
      const onboardStepsJson: QueryData = storedSteps
        ? JSON.parse(storedSteps)
        : {};
      const screenIndex = stepsSequence.indexOf(screenKey);
      if (screenIndex === -1 || !onboardStepsJson)
        return {} as Record<OnboardStepKey, any>;
      const failedKeys = stepsSequence
        .slice(0, screenIndex)
        .filter((key) => !onboardStepsJson[key]);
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
    [userDetails]
  );

  return {
    setSuccessStatus,
    getFailedKeysWithValues,
    storeStepStatusLocally,
  };
};

export default useOnboardingStepsCompletion;
