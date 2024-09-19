import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getPoseChallengeImage } from '@api';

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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to search artists'),
      });
    },
    ...options,
  });

  return verificationPoseQuery;
};

export default useVerificationPoseQuery;
