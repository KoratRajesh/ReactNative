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

  const { refetch: refetchMatches } = useSchmoozedYouMatchesV2();
  const { mutate: updateSYFilters } = useUpdateSYFilters();

  const checkForRefetch = async () => {
    const data = queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches()
    );

    if (!data) {
      return [];
    }
    const buckets: number[] = [];
    data.bucketedSyMatches.forEach((bucket) => {
      const totalMatches = bucket.matches.length;
      const remainingMatches = bucket.remainingCount;
      const slotLimit = bucket.slotLimit;

      if (remainingMatches > 0 && totalMatches < 3 * slotLimit) {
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
    const onlyVerifiedProfiles = queryClient.getQueryData<SYFiltersData>(
      QueryKeyGenerator.SyFilters()
    )?.onlyVerifiedProfiles;

    const { data } = await getSchmoozedYouBucketedMatches({
      authToken: authToken,
      refresh_buckets: refresh_buckets,
      onlyVerifiedProfiles: onlyVerifiedProfiles ?? false,
    });
    queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      (prev) => {
        if (!prev) return prev;
        const allExistingUserIds = new Set(
          prev.bucketedSyMatches.flatMap((bucket) =>
            bucket.matches.map((match) => match.otherUserProfile.userId)
          )
        );
        return {
          ...prev,
          totalSyMatchesCount: data.totalSyMatchesCount,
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
    setTimeout(() => {
      refetchMatches();
    }, 400);
  }, [queryClient, refetchMatches, updateSYFilters]);

  return { checkForRefetch, toggleVerificationFilter };
};

export default useFetchSyBucketData;
