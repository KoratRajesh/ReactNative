import { useSignInStatus } from '@hooks';
import { QueryData } from './types';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useOnboardingStepsCompletionQuery = <T = QueryData>(
  options?: Options<T>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QueryKeyGenerator.OnboardingStepsData(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (previousData) {
        return previousData;
      } else {
        return {
          firstName: false,
          gender: false,
          dob: false,
          occupationalStatus: false,
          photos: false,
          watchlist: false,
          artists: false,
          matchPreferences: false,
          datingIntentions: false,
          memeVibe: false,
          memeLanguage: false,
        };
      }
    },
    enabled: isSignedIn,
    refetchOnWindowFocus: true,
    onError: () => {
      console.error('Failed to fetch onboarding steps completion data');
    },
    ...options,
  });

  return query;
};

export default useOnboardingStepsCompletionQuery;
