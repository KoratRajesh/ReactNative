import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useAuth, useSignInStatus } from '../auth';
import useSchmoozedYouMatchesV2, {
  SchmoozedYouMatchesV2QueryData,
} from './useSchmoozedYouMatchesV2';

import { QueryKeyGenerator } from '@utils';
import { SYFiltersData } from './useFetchSYFilters';
import { SchmoozedYouCacheData } from './useSchmoozedYouCache';
import { getSchmoozedYouBucketedMatches } from '@api';
import { useCallback } from 'react';
import { useQueryClient } from '@providers';
import useUpdateSYFilters from './useUpdateSYFilters';

const useFetchSyBucketData = () => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const { refetch: refetchMatches } = useSchmoozedYouMatchesV2({
    enabled: false,
  });
  const { mutate: updateSYFilters } = useUpdateSYFilters();

  const checkForRefetch = async () => {
    const filterKey =
      primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
    const data = queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
    );

    if (!data) {
      return [];
    }
    const buckets: number[] = [];
    data.bucketedSyMatches.forEach((bucket) => {
      const totalMatches = bucket.matches.length;
      const hasMoreAfter = bucket.hasMoreAfter;
      const unlockedLimit = bucket.unlockedLimit;

      if (hasMoreAfter && totalMatches < 3 * unlockedLimit) {
        buckets.push(bucket.id);
      }
    });

    if (buckets.length > 0) {
      await fetchBucketData(buckets);
    }
  };

  const fetchBucketData = async (refresh_buckets: number[]) => {
    if (!isSignedIn || !authToken) {
      throw new Error('User not authenticated!');
    }

    const filterKey =
      primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
    const queryData = queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
    );
    let backendFilterKey = '';
    if (queryData) {
      backendFilterKey =
        queryData?.filterConfig.filters.find(
          (filter) => filter.key === filterKey
        )?.backendFilterKey ?? '';
    }
    const { data } = await getSchmoozedYouBucketedMatches({
      authToken: authToken,
      refresh_buckets: refresh_buckets,
      filter: backendFilterKey ?? '',
      app_requested_refresh: false,
    });

    if (data.appShouldHardRefresh) {
      // Cancel and remove all queries
      await queryClient.cancelQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      });
      queryClient.removeQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      });

      const targetFilterKey = filterKey || 'all';
      queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches(targetFilterKey),
        data
      );
      return;
    }

    queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey),
      (prev) => {
        if (!prev) return prev;

        // Normal incremental update - merge new matches with existing ones
        const allExistingUserIds = new Set(
          prev.bucketedSyMatches.flatMap((bucket) =>
            bucket.matches.map((match) => match.otherUserProfile.userId)
          )
        );

        return {
          ...prev,
          refetchAfterSecs: data.refetchAfterSecs,
          appShouldHardRefresh: data.appShouldHardRefresh,
          filterConfig: data.filterConfig, // Update filter config with latest counts
          advancedFilters: data.advancedFilters,
          bucketedSyMatches: prev.bucketedSyMatches.map((bucket) => {
            const newBucket = data.bucketedSyMatches.find(
              (item) => item.id === bucket.id
            );
            if (!newBucket) return bucket;

            // Filter out matches that already exist in any bucket
            const newMatches = newBucket.matches.filter(
              (match) => !allExistingUserIds.has(match.otherUserProfile.userId)
            );

            return {
              ...bucket,
              matches: [...bucket.matches, ...newMatches],
            };
          }),
        };
      }
    );
  };

  /**
   * Paginate a specific bucket using cursor-based pagination
   * bucketId - to paginate
   * limit - total matches to fetch (optional)
   */
  const paginateBucket = async (bucketId: number, limit?: number) => {
    if (!isSignedIn || !authToken) {
      throw new Error('User not authenticated!');
    }

    const filterKey =
      primitiveStorage.getString(MetaInfoStorageKeys.SYFilter) ?? 'all';
    const queryData = queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
    );

    if (!queryData) {
      return;
    }

    // Find the bucket to paginate
    const bucket = queryData.bucketedSyMatches.find((b) => b.id === bucketId);
    if (!bucket || !bucket.hasMoreAfter) {
      return; // No more data to fetch
    }

    // Get the cursor from the last match in the bucket
    const lastMatch = bucket.matches[bucket.matches.length - 1];
    if (!lastMatch?.cursor) {
      console.warn('[paginateBucket] No cursor found for last match');
      return;
    }

    const backendFilterKey =
      queryData?.filterConfig.filters.find((filter) => filter.key === filterKey)
        ?.backendFilterKey ?? '';

    // Fetch paginated data
    const { data } = await getSchmoozedYouBucketedMatches({
      authToken: authToken,
      filter: backendFilterKey ?? '',
      search_after: lastMatch.cursor,
      limit: limit || 20, //bucket.unlockedLimit
      bucket: bucketId,
    });

    // Handle hard refresh before updating query data
    if (data.appShouldHardRefresh) {
      // Cancel and remove all queries
      await queryClient.cancelQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      });
      queryClient.removeQueries({
        queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      });

      // Set data for the current filter (default to 'all' if filterKey is not available)
      const targetFilterKey = filterKey || 'all';
      queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches(targetFilterKey),
        data
      );
      return;
    }

    // Update query data with paginated results
    queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey),
      (prev) => {
        if (!prev) return prev;

        // Get existing user IDs to avoid duplicates
        const allExistingUserIds = new Set(
          prev.bucketedSyMatches.flatMap((bucket) =>
            bucket.matches.map((match) => match.otherUserProfile.userId)
          )
        );

        return {
          ...prev,
          refetchAfterSecs: data.refetchAfterSecs,
          appShouldHardRefresh: data.appShouldHardRefresh,
          filterConfig: data.filterConfig,
          advancedFilters: data.advancedFilters,
          bucketedSyMatches: prev.bucketedSyMatches.map((bucket) => {
            if (bucket.id !== bucketId) return bucket;

            const newBucket = data.bucketedSyMatches.find(
              (item) => item.id === bucket.id
            );
            if (!newBucket) return bucket;

            // remove duplicates from this response
            const newUserIdsInThisResponse = new Set();
            const newMatches = newBucket.matches.filter((match) => {
              const userId = match.otherUserProfile.userId;
              if (
                allExistingUserIds.has(userId) ||
                newUserIdsInThisResponse.has(userId)
              ) {
                return false;
              }
              newUserIdsInThisResponse.add(userId);
              return true;
            });

            return {
              ...bucket,
              matches: [...bucket.matches, ...newMatches],
              hasMoreAfter: newBucket.hasMoreAfter,
            };
          }),
        };
      }
    );
  };

  const toggleFilter = useCallback((filter: string) => {
    console.log('[toggleFilter] Setting filter to:', filter);
    primitiveStorage.set(MetaInfoStorageKeys.SYFilter, filter);
  }, []);

  const toggleVerificationFilter = useCallback(() => {
    queryClient.setQueryData<SYFiltersData>(
      QueryKeyGenerator.SyFilters(),
      (prev) => {
        if (!prev) return prev;
        const newData = {
          ...prev,
          onlyVerifiedProfiles: !prev.onlyVerifiedProfiles,
        };
        updateSYFilters({
          payload: {
            only_verified_profiles: newData.onlyVerifiedProfiles,
          },
        });
        primitiveStorage.set(
          MetaInfoStorageKeys.SYVerificationCheck,
          newData.onlyVerifiedProfiles
        );

        return newData;
      }
    );

    // remove recent matches from cache because the grid should purely rely on the data sent from the server
    queryClient.setQueryData<SchmoozedYouCacheData>(
      QueryKeyGenerator.SchmoozedYouCache(),
      (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          recentMatches: [],
        };
      }
    );

    // refetch the matches
    primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
    setTimeout(() => {
      refetchMatches();
    }, 400);
  }, [queryClient, refetchMatches, updateSYFilters]);

  return {
    checkForRefetch,
    toggleVerificationFilter,
    toggleFilter,
    paginateBucket,
  };
};

export default useFetchSyBucketData;
