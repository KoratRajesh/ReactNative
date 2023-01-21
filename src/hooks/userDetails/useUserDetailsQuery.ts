import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getUserProfile } from '@api';

import {
  getDobString,
  Logger,
  mapValueToReviewState,
  QueryKeyGenerator,
} from '@utils';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';

import { UserProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type Options = Omit<
  UseQueryOptions<UserProfile, unknown, UserProfile, string[]>,
  'queryKey' | 'queryFn' | 'cacheTime' | 'select'
>;

const useUserDetailsQuery = ({ onError, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const userDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUser(),
    queryFn: ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return getUserProfile({ authToken, abortSignal: signal });
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onSuccess: saveUserDataToStorage,
    placeholderData: getUserDataFromStorage,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self user data', { cause: error }),
      });
    },
    ...options,
  });

  return userDetailsQuery;
};

/**
 * @description
 * Saves user's data to storage for use as placeholder data next time when the network
 * request will be made. Not all the data will be saved, only the important pieces will be
 * saved.
 */
const saveUserDataToStorage = (data: UserProfile) => {
  primitiveStorage.set(UserInfoStorageKeys.Dob, getDobString(data.dob));
  primitiveStorage.set(UserInfoStorageKeys.FirstName, data.firstName);
  primitiveStorage.set(UserInfoStorageKeys.Gender, data.gender);
  primitiveStorage.set(
    UserInfoStorageKeys.IsOnboardingComplete,
    data.isOnboardingComplete
  );
  primitiveStorage.set(UserInfoStorageKeys.ProfilePhoto, data.profilePhotoUrl);
  primitiveStorage.set(
    UserInfoStorageKeys.Pronouns,
    JSON.stringify(data.pronouns)
  );
  primitiveStorage.set(UserInfoStorageKeys.ReviewState, data.reviewState);
  primitiveStorage.set(UserInfoStorageKeys.UserId, data.userId);
};

/**
 * @description
 * Load data from storage to be displayed till the time the query obtains data from the
 * server.
 */
const getUserDataFromStorage = () => {
  const userData: Partial<UserProfile> = {};

  if (primitiveStorage.contains(UserInfoStorageKeys.Dob)) {
    userData.dob = new Date(
      primitiveStorage.getString(UserInfoStorageKeys.Dob) ?? ''
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.FirstName)) {
    userData.firstName = primitiveStorage.getString(
      UserInfoStorageKeys.FirstName
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.Gender)) {
    userData.gender = primitiveStorage.getString(UserInfoStorageKeys.Gender);
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.IsOnboardingComplete)) {
    userData.isOnboardingComplete = primitiveStorage.getBoolean(
      UserInfoStorageKeys.IsOnboardingComplete
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.ProfilePhoto)) {
    userData.profilePhotoUrl = primitiveStorage.getString(
      UserInfoStorageKeys.ProfilePhoto
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.Pronouns)) {
    userData.pronouns = JSON.parse(
      primitiveStorage.getString(UserInfoStorageKeys.Pronouns) ?? '[]'
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.ReviewState)) {
    userData.reviewState = mapValueToReviewState(
      primitiveStorage.getString(UserInfoStorageKeys.ReviewState) ?? ''
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.UserId)) {
    userData.userId = primitiveStorage.getNumber(UserInfoStorageKeys.UserId);
  }

  return userData;
};

export default useUserDetailsQuery;
