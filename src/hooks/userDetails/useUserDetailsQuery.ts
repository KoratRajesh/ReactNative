import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { ReviewState, UserProfile } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth } from '../auth';

import { getUserProfile } from '@api';
import Constants from 'expo-constants';
import { setOtelUserId } from '../../otel';

const USER_MATCH_MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const USER_MATCH_MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;
const USER_MATCH_MAX_DIST: number =
  Constants.expoConfig?.extra?.userMaxMatchDistance;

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
  const clearAuthData = useAuth((auth) => auth.clearAuthData);

  const userDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUser(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getUserProfile({ authToken });
      setOtelUserId(data.userId);
      return data;
    },
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    placeholderData: getUserDataFromStorage,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      if (error.message === 'Unauthorized') {
        clearAuthData();
      }

      Logger.error({
        error: new Error('Failed to fetch self user data'),
      });
    },
    ...options,
  });

  return userDetailsQuery;
};

/**
 * @description
 * Load data from storage to be displayed till the time the query obtains data from the
 * server.
 */
const getUserDataFromStorage = () => {
  const userData: UserProfile = {
    emailNotificationMeta: {
      altEmail: '',
      isNotificationOn: false,
    },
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
    isResetOperationPending: false,
    pauseStatus: false,
    showRatingCard: false,
    retryVerificationAfterTs: 0,
    hasEnabledReadReceipts: false,
  };
  return userData;
};

export default useUserDetailsQuery;
