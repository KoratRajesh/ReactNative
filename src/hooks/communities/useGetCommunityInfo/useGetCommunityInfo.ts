import { Logger, QueryKeyGenerator } from '@utils';

import Constants from 'expo-constants';
import createFirestoreQuery from './createFirestoreQuery';
import { getParsedResponses } from './getParsedResponses';
import { useQuery } from '@tanstack/react-query';
import { useSignInStatus } from '../../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useGetCommunityInfoQuery = ({
  communityIdentifiers,
}: {
  communityIdentifiers: string[];
}) => {
  const { isSignedIn } = useSignInStatus();

  /**
   * Reads data from Firebase only once and caches it. Change listener to it is created
   * inside useEffect.
   *
   * TODO: Reduce stale time and cache time when storage layer is added.
   */
  const communityInfoQuery = useQuery({
    queryKey: QueryKeyGenerator.CommunityInfo(),
    queryFn: async () => {
      const query = createFirestoreQuery({
        communityIdentifiers,
      });

      const collectionSnapshot = await query.get();
      if (collectionSnapshot.metadata.fromCache) {
        throw Error('getting from cache');
      }
      const responseMap = getParsedResponses({
        rawCollection: collectionSnapshot,
      });

      return responseMap;
    },
    // initialData: getInitialDataFromDB(
    //   database,
    //   chatListType,
    //   chatRoomTypeValue
    // ),
    enabled: isSignedIn,
    retry: REQUEST_RETRY_COUNT,
    refetchOnWindowFocus: 'always',
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 5,
    onError: (error) => {
      //   if (onError) {
      //     onError(error);
      //   }
      console.log(error);
      Logger.error({
        error: new Error('Failed to fetch chatrooms list'),
      });
    },
    // ...options,
  });

  return communityInfoQuery;
};

export default useGetCommunityInfoQuery;
