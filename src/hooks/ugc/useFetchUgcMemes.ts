import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchMyMemes } from '@api';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import { UgcMeme } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryData = {
  memes: UgcMeme[];
};

const useFetchUgcMemes = (args: { offset: number }) => {
  const queryClient = useQueryClient();
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const ugcMemeQuery = useQuery({
    queryKey: QueryKeyGenerator.MyUgcMemesData(),
    queryFn: async ({ queryKey }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const { memes } = await fetchMyMemes({
        authToken,
        limit: 50,
        offset: args.offset * 50, // Always start from the first page
      });

      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      if (args.offset == 0) {
        return memes;
      }
      // TODO: Handle de-duplication.
      if (previousData) {
        const oldList = previousData.memes;
        if (!oldList) {
          throw new Error(
            'Content/meme list inside previously saved data was not found!'
          );
        }

        return [...oldList, ...memes];
      } else {
        return memes;
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: Infinity,
    cacheTime: Infinity,
    retry: REQUEST_RETRY_COUNT,
  });

  return ugcMemeQuery;
};

export default useFetchUgcMemes;
