import {
    Logger,
    QueryKeyGenerator,
    retryCondition,
    retryDelayCondition,
  } from '@utils';
  
  import { getPokeProfiles } from '@api';
  import { useSignInStatus } from '../auth';
import { useQuery } from '@tanstack/react-query';
  
  type APIResponse = Awaited<ReturnType<typeof getPokeProfiles>>;
  export type ToPokeProfilesQueryData = APIResponse;
  const useToPokeProfiles = () => {
    const { isSignedIn } = useSignInStatus();
    return useQuery({
      queryKey: QueryKeyGenerator.PokeProfiles(),
      queryFn: async () =>{
        if(!isSignedIn){
            throw new Error('User not authenticated!');
        }
        const data = await getPokeProfiles();
        return data;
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
          error: new Error(`Failed to fetch shortcut profiles`),
        });
      },
    });
  };
  export default useToPokeProfiles