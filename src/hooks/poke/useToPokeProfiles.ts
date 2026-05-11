import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { getPokeProfiles } from '@api';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getPokeProfiles>>;
export type ToPokeProfilesQueryData = APIResponse;
const useToPokeProfiles = () => {
  const client = useQueryClient();
  const { isSignedIn } = useSignInStatus();
  return useQuery({
    queryKey: QueryKeyGenerator.PokeProfiles(),
    queryFn: async () => {
      if (!isSignedIn) {
        throw new Error('User not authenticated!');
      }
      const previousPokeProfilesData =
        client.getQueryState<ToPokeProfilesQueryData>(
          QueryKeyGenerator.PokeProfiles()
        )?.data;
      let limit = 5;
      const excluded: number[] = [];
      if (previousPokeProfilesData === undefined) {
        limit = 15;
      } else {
        previousPokeProfilesData?.suggestions?.forEach((item) => {
          excluded.push(item.otherUserProfile.userId);
        });
      }
      const { suggestions, totalPokeSuggestionCount } = await getPokeProfiles(
        limit,
        excluded
      );
      return {
        suggestions: excluded.length
          ? previousPokeProfilesData?.suggestions.concat(suggestions)
          : suggestions,
        totalPokeSuggestionCount,
      };
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      console.log(error);
      Logger.error({
        error: new Error(`Failed to fetch poke profiles`),
      });
    },
  });
};
export default useToPokeProfiles;
