import { useState, useCallback } from 'react';
import { OnboardStepKey, OnboardStepStatus } from './types';
import { useUserDetailsQuery } from '@hooks/userDetails';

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
  const [status, setStatus] = useState<OnboardStepStatus>({
    firstName: false,
    gender: false,
    dob: false,
    occupationalStatus: false,
    photos: false,
    artists: false,
    watchlist: false,
    matchPreferences: false,
    datingIntentions: false,
    memeVibe: false,
    memeLanguage: false,
  });
  const setSuccessStatus = useCallback((key: OnboardStepKey) => {
    setStatus((prevStatus) => ({ ...prevStatus, [key]: false }));
  }, []);

  const getFailedKeysForScreen = useCallback(
    (screenKey: OnboardStepKey): OnboardStepKey[] => {
      const screenIndex = stepsSequence.indexOf(screenKey);
      if (screenIndex === -1) return [];
      const dependencies = stepsSequence.slice(0, screenIndex);
      return dependencies.filter((key) => !status[key]);
    },
    [status]
  );

  const getStoredValuesForKeys = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (keys: OnboardStepKey[]): Record<OnboardStepKey, any> => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const values: Record<OnboardStepKey, any> = {} as Record<
        OnboardStepKey,
        string | Date
      >;
      keys.forEach((key) => {
        const value = userDetails?.[key];
        if (value !== undefined && value !== null) {
          values[key] = value;
        }
        if (key === 'occupationalStatus') {
          if (value === 'studying') {
            values['school'] = userDetails?.school;
          } else {
            values['work'] = userDetails?.work;
          }
        }
        if (key === 'watchlist') {
          let watchlistDataSource: string | undefined;
          const watchlistItemList: {
            externalId: number;
            type: string;
          }[] = [];
          const watchlist = userDetails?.watchlist ?? [];
          watchlist.forEach((item) => {
            watchlistItemList.push({
              externalId: item.externalId,
              type: item.type,
            });
            watchlistDataSource = item.externalSource;
          });
          values[key] = {
            entities: watchlistItemList,
            externalSource: watchlistDataSource,
          };
        }
        if (key === 'artists') {
          const artistIdList: string[] = [];
          let artistDataSource: string | undefined;
          const artistslist = userDetails?.artists ?? [];
          artistslist.forEach((artist) => {
            artistIdList.push(artist.externalId);
            artistDataSource = artist.externalSource;
          });
          values[key] = {
            externalIds: artistIdList,
            externalSource: artistDataSource,
          };
        }
        if (key === 'matchPreferences') {
          values['matchWithGenders'] = userDetails?.matchWithGenders;
          values['matchWithMaxAge'] = userDetails?.matchWithMaxAge;
          values['matchWithMinAge'] = userDetails?.matchWithMinAge;
        }
        if (key === 'memeVibe') {
          values['memeSeedItems'] = userDetails?.memeSeeds;
        }
      });
      return values;
    },
    [userDetails]
  );

  return {
    setSuccessStatus,
    getFailedKeysForScreen,
    getStoredValuesForKeys,
  };
};

export default useOnboardingStepsCompletion;
