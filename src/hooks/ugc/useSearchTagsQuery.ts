import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { searchArtist, searchMedia, searchTags } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { SearchType } from '@navigation/flows/PostOnboarding/screens/UGC/screens/SpecificSeeds/components/CategorySection/types';
import { useSpotifyToken } from '@hooks/userDetails/useArtistSearchQuery';
import useFetchAllUgcTags from './useFetchAllUgcTags';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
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
