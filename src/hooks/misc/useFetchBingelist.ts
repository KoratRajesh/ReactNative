import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getBingelistsData } from '@api';
import { InitWatchlist } from '@types';
import { useAuth, useSignInStatus } from '@hooks';

type QueryData = InitWatchlist[][];

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchBingelist = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  if (!authToken) {
    throw new Error('User not authenticated');
  }
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.ReportReasonsData(),
    queryFn: async () => {
      const data = await getBingelistsData({ authToken });
      const box1: InitWatchlist[] = []; // Movies
      const box2: InitWatchlist[] = []; // TV Shows
      const box3: InitWatchlist[] = []; // Cartoons/Anime/Trash Content
      const box4: InitWatchlist[] = []; // Movies/TV Shows

      const movies: InitWatchlist[] = [];
      const tvShows: InitWatchlist[] = [];
      const animeCartoons: InitWatchlist[] = [];

      data.forEach((item) => {
        if (item.subtype === 'Movies') {
          movies.push(item);
        } else if (item.subtype === 'TV Shows') {
          tvShows.push(item);
        } else {
          animeCartoons.push(item);
        }
      });

      const movieSplitIndex = Math.floor(movies.length * 0.5);
      const tvShowSplitIndex = Math.floor(tvShows.length * 0.5);

      box1.push(...movies.slice(0, movieSplitIndex));
      box4.push(...movies.slice(movieSplitIndex));

      box2.push(...tvShows.slice(0, tvShowSplitIndex));
      box4.push(...tvShows.slice(tvShowSplitIndex));

      box3.push(...animeCartoons);

      return [box1, box2, box3, box4];
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self init data'),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useFetchBingelist;
