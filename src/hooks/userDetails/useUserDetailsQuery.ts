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

import { Gender, ReviewState, UserProfile } from '@types';

const USER_MATCH_MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const USER_MATCH_MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const USER_MATCH_MAX_DIST: number =
  Constants.expoConfig?.extra?.userMaxMatchDistance;
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<UserProfile, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: UserProfile) => TData;
}

const useUserDetailsQuery = <T = UserProfile>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const userDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUser(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getUserProfile({ authToken });
      setTimeout(() => saveUserDataToStorage(data), 0);

      return data;
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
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
    UserInfoStorageKeys.MatchWithGenders,
    JSON.stringify(data.matchWithGenders)
  );
  primitiveStorage.set(
    UserInfoStorageKeys.MatchWithMaxAge,
    data.matchWithMaxAge
  );
  primitiveStorage.set(
    UserInfoStorageKeys.MatchWithMinAge,
    data.matchWithMinAge
  );
  primitiveStorage.set(
    UserInfoStorageKeys.ProfilePhoto,
    data.profilePhotoUrl ?? ''
  );
  primitiveStorage.set(
    UserInfoStorageKeys.Pronouns,
    JSON.stringify(data.pronouns)
  );
  primitiveStorage.set(UserInfoStorageKeys.ReviewState, data.reviewState);
  primitiveStorage.set(UserInfoStorageKeys.UserId, data.userId);
  primitiveStorage.set(
    UserInfoStorageKeys.UserMedia,
    JSON.stringify(data.userMedia)
  );
  primitiveStorage.set(
    UserInfoStorageKeys.UserLoginMethod,
    data.userLoginMethod
  );
};

/**
 * @description
 * Load data from storage to be displayed till the time the query obtains data from the
 * server.
 */
const getUserDataFromStorage = () => {
  const userData: UserProfile = {
    activeChatroomCount: 0,
    bioPromptResponses: [],
    receivedProfileCompletionReward: false,
    activeMatchesCount: 0,
    isDeleted: false,
    incognitoStatus: false,
    occupationalStatus: '',

    // Fields saved in storage
    dob: new Date(),
    firstName: '',

    fullFirstName: '',
    gender: 'Non-Binary',
    hasExpandedMatchesBracket: false,
    hasMatchesSlightlyAway: false,
    isOnboardingComplete: false,
    matchWithGenders: [],
    matchWithMaxAge: USER_MATCH_MAX_AGE,
    matchWithMinAge: USER_MATCH_MIN_AGE,
    maxMatchDistance: USER_MATCH_MAX_DIST,
    profilePhotoUrl: '',
    reviewState: ReviewState.NA,
    userId: 0,
    userMedia: [],
    allowUxCamRecording: true,
    isProfileVerified: false,
    verificationState: 'NA',
    hasAnySuccessfulProfileVerification: false,
    poseChallengeState: 'NA',
    badges: [],
    userUuid: '',
    hasApprovedGalleryMedia: false,
    shouldForceVerify: false,
    city: '',
    state: '',
    userLoginMethod: '',
    poseChallengeLog: {
      poseChallengeState: 'NA',
      url: '',
    },
    humanFaceReviewState: 'NA',
    isInstagramLinked: false,
    isNameHidden: false,
  };

  if (primitiveStorage.contains(UserInfoStorageKeys.Dob)) {
    userData.dob = new Date(
      primitiveStorage.getString(UserInfoStorageKeys.Dob) as string
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.FirstName)) {
    userData.firstName = primitiveStorage.getString(
      UserInfoStorageKeys.FirstName
    ) as string;
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.Gender)) {
    userData.gender = primitiveStorage.getString(
      UserInfoStorageKeys.Gender
    ) as Gender;
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.MatchWithGenders)) {
    userData.matchWithGenders = JSON.parse(
      primitiveStorage.getString(UserInfoStorageKeys.MatchWithGenders) ?? '[]'
    );
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.MatchWithMaxAge)) {
    userData.matchWithMaxAge = primitiveStorage.getNumber(
      UserInfoStorageKeys.MatchWithMaxAge
    ) as number;
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.MatchWithMinAge)) {
    userData.matchWithMinAge = primitiveStorage.getNumber(
      UserInfoStorageKeys.MatchWithMinAge
    ) as number;
  }

  if (primitiveStorage.contains(UserInfoStorageKeys.ProfilePhoto)) {
    userData.profilePhotoUrl = primitiveStorage.getString(
      UserInfoStorageKeys.ProfilePhoto
    ) as string;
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
    userData.userId = primitiveStorage.getNumber(
      UserInfoStorageKeys.UserId
    ) as number;
  }
  if (primitiveStorage.contains(UserInfoStorageKeys.UserMedia)) {
    userData.userMedia = JSON.parse(
      primitiveStorage.getString(UserInfoStorageKeys.UserMedia) as string
    );
  }
  if (primitiveStorage.contains(UserInfoStorageKeys.UserLoginMethod)) {
    userData.userLoginMethod = primitiveStorage.getString(
      UserInfoStorageKeys.UserLoginMethod
    ) as string;
  }

  return userData;
};

export default useUserDetailsQuery;
