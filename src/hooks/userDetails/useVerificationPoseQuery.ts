import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getPoseChallengeImage } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BaseOptions = Omit<
  UseQueryOptions<string, unknown, string, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useVerificationPoseQuery = ({ onError, ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const verificationPoseQuery = useQuery({
    queryKey: QueryKeyGenerator.VerificationPose(),
    queryFn: async () => {
      const pose = await getPoseChallengeImage({
        authToken,
      });
      return pose;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to search artists', { cause: error }),
      });
    },
    ...options,
  });

  return verificationPoseQuery;
};

export default useVerificationPoseQuery;
