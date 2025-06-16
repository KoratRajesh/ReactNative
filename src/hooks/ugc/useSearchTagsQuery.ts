import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { searchArtist, searchMedia, searchTags } from '@api';
import { useAuth, useSignInStatus } from '../auth';

import { SearchType } from '@navigation/flows/PostOnboarding/screens/UGC/screens/SpecificSeeds/components/CategorySection/types';
import useFetchAllUgcTags from './useFetchAllUgcTags';
import { useSpotifyToken } from '@hooks/userDetails/useArtistSearchQuery';

type IApiReturnType = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  isSelected: boolean;
  categoryId: number;
}[];

type BaseOptions = Omit<
  UseQueryOptions<IApiReturnType, unknown, IApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  query: string;
  categoryId: number;
  searchType: SearchType;
}

const useSearchTagsQuery = ({
  query,
  categoryId,
  searchType,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  const { data: spotifyToken } = useSpotifyToken();
  const { data: sportsData } = useFetchAllUgcTags({
    select: (data) => data.sports.seeds,
  });

  const ugcTagSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcTagsSearch(query),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (searchType == 'movies') {
        const { mediaList } = await searchMedia({
          searchTerm: query,
          authToken,
        });
        return mediaList.map((tag) => ({
          id: tag.externalId,
          isSelected: false,
          categoryId,
          name: tag.title,
          type: -1,
          type_meta: tag.type,
        }));
      }
      if (searchType == 'artist') {
        const { artistList } = await searchArtist({
          searchTerm: query,
          abortSignal: signal,
          authToken: spotifyToken ?? '',
        });

        return artistList.map((tag) => ({
          id: tag.externalId,
          isSelected: false,
          categoryId,
          name: tag.title,
          type: -1,
          type_meta: 'artist',
        }));
      }
      if (searchType == 'backend') {
        const data = await searchTags({
          authToken,
          query,
          abortSignal: signal,
          limit: 20,
        });
        return data.map((tag) => ({
          ...tag,
          isSelected: false,
          categoryId,
        }));
      }
      if (searchType == 'sports') {
        const filteredData = sportsData
          ? sportsData
              .filter((item) =>
                item.name.toLowerCase().includes(query.toLowerCase())
              )
              .map((tag) => ({ ...tag, isSelected: false, categoryId }))
          : [];
        return filteredData;
      }
    },
    enabled: isSignedIn && query.length > 0,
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
        error: new Error('Failed to fetch tags list'),
      });
    },
    ...options,
  });

  return ugcTagSearchQuery;
};

export default useSearchTagsQuery;
