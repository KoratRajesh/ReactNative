import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { startMatchMakerChat } from '@api';

type APIResponse = Awaited<ReturnType<typeof startMatchMakerChat>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useStartMatchMakerChatQuery = <T = QueryData>(
  {
    interview_type,
    meeting_from_flow,
    enabled,
    onError,
    ...options
  }: Options<T> & {
    interview_type: 'about_me' | 'ideal_match';
    meeting_from_flow: 'onboarding' | 'matchmaker_tab';
    enabled: boolean;
  } = {
    interview_type: 'about_me',
    meeting_from_flow: 'matchmaker_tab',
    enabled: false,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const startMatchMakerQuery = useQuery({
    queryKey: QueryKeyGenerator.MatchMakerChatStart(interview_type),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return startMatchMakerChat({
        interview_type,
        meeting_from_flow,
        authToken,
      });
    },
    enabled: isSignedIn && !!authToken && enabled,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error as Error);
      }
      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return startMatchMakerQuery;
};

export default useStartMatchMakerChatQuery;
