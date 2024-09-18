import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchLivenessResults } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof fetchLivenessResults>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  sessionId: string;
}

const useFetchRekogResults = <T = QueryData>({
  onError,
  enabled = false,
  sessionId,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.RekogResults(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      if (!sessionId) {
        throw new Error('Session ID not provided!');
      }

      const data = await fetchLivenessResults({
        authToken,
        sessionId,
      });
      console.log(JSON.stringify(data));
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (profile: UserProfile) => {
          return {
            ...profile,
            verificationState: data.profile_verification_state,
            poseChallengeLog: {
              poseChallengeState: data.pose_challenge_log.pose_challenge_state,
              url: data.pose_challenge_log.url,
            },
          };
        }
      );

      return data;
    },
    enabled: enabled && isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchProductQuery;
};

export default useFetchRekogResults;
