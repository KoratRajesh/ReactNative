/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { OnboardingInputData, OnboardStepKey, QueryData } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { Gender } from '@types';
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
  const storeStepStatusLocally = (
    key: OnboardStepKey,
    data: OnboardingInputData
  ) => {
    const onboardSteps = primitiveStorage.getString(
      MetaInfoStorageKeys.OnboardingStepsInfo
    );
    const onboardStepsJson = onboardSteps
      ? JSON.parse(onboardSteps)
      : (Object.fromEntries(
          (
            [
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
            ] as OnboardStepKey[]
          ).map((key) => [key, false])
        ) as QueryData);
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
    const stepIndex = stepsSequence.indexOf(key);
    if (stepIndex === -1) return;
    const updatedStatus = { ...onboardStepsJson };
    for (let i = 0; i <= stepIndex; i++) {
      updatedStatus[stepsSequence[i]] = true;
    }
    primitiveStorage.set(
      MetaInfoStorageKeys.OnboardingStepsInfo,
      JSON.stringify(updatedStatus)
    );
  };

  const removeEmptyValues = (obj: Record<string, any>) => {
    return Object.fromEntries(
      Object.entries(obj).filter(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ([_, value]) =>
          value !== null &&
          value !== undefined &&
          (Array.isArray(value) ? value.length > 0 : true)
      )
    );
  };

  const getFailedKeysWithValues = useCallback(
    (screenKey: OnboardStepKey): Record<OnboardStepKey, any> => {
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
        .filter((key) => onboardStepsJson[key] !== true);
      const values: Record<OnboardStepKey, any> = {} as Record<
        OnboardStepKey,
        any
      >;
      const onboardData = primitiveStorage.getString(
        MetaInfoStorageKeys.OnboardingUserInfo
      );
      let onboardUserInfoJson: OnboardingInputData | null = null;
      try {
        onboardUserInfoJson = onboardData
          ? (JSON.parse(onboardData) as OnboardingInputData)
          : null;
      } catch (_) {
        /* empty */
      }
      if (onboardUserInfoJson) {
        const keyMapping: Record<OnboardStepKey, any> = {
          firstName: removeEmptyValues({
            firstName: onboardUserInfoJson.firstName,
            isNameHidden: onboardUserInfoJson.isNameHidden,
          }),
          gender: removeEmptyValues({
            gender: onboardUserInfoJson.gender
              ? (onboardUserInfoJson.gender as Gender)
              : null,
          }),
          dob: removeEmptyValues({
            dob: onboardUserInfoJson.dob
              ? new Date(onboardUserInfoJson.dob)
              : null,
          }),
          occupationalStatus: removeEmptyValues({
            occupationalStatus: onboardUserInfoJson.occupationalStatus,
            school: onboardUserInfoJson.school,
            work: onboardUserInfoJson.work,
          }),
          photos: {},
          watchlist: removeEmptyValues({
            watchlist: Array.isArray(onboardUserInfoJson.watchlist?.entities)
              ? onboardUserInfoJson.watchlist
              : null,
          }),
          artists: removeEmptyValues({
            artists: Array.isArray(onboardUserInfoJson.artists?.externalIds)
              ? onboardUserInfoJson.artists
              : null,
          }),
          matchPreferences: removeEmptyValues({
            matchWithGenders: Array.isArray(
              onboardUserInfoJson.matchWithGenders
            )
              ? (onboardUserInfoJson.matchWithGenders as Gender[])
              : [],
            matchWithMinAge: onboardUserInfoJson.matchWithMinAge,
            matchWithMaxAge: onboardUserInfoJson.matchWithMaxAge,
          }),
          datingIntentions: removeEmptyValues({
            datingIntentions: onboardUserInfoJson.datingIntentions,
          }),
          memeVibe: removeEmptyValues({
            memeVibeIds: Array.isArray(onboardUserInfoJson.memeVibeIds)
              ? (onboardUserInfoJson.memeVibeIds as number[])
              : [],
          }),
          memeLanguage: removeEmptyValues({
            memeFilterIds: Array.isArray(onboardUserInfoJson.memeFilterIds)
              ? (onboardUserInfoJson.memeFilterIds as number[])
              : [],
            memeLanguageIds: Array.isArray(onboardUserInfoJson.memeLanguageIds)
              ? (onboardUserInfoJson.memeLanguageIds as number[])
              : [],
          }),
        };
        failedKeys.forEach((key) => {
          if (keyMapping[key]) {
            Object.assign(values, keyMapping[key]);
          }
        });
      }
      return values;
    },
    []
  );

  return {
    setSuccessStatus,
    getFailedKeysWithValues,
    storeStepStatusLocally,
  };
};

export default useOnboardingStepsCompletion;
