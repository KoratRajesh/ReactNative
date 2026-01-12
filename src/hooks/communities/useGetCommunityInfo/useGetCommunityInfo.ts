import { Logger, QueryKeyGenerator } from '@utils';
import { getParsedResponses, transformCommunity } from './getParsedResponses';

import { useQueryClient } from '@providers';
import firestore from '@react-native-firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useEffect } from 'react';
import { useSignInStatus } from '../../auth';
import createFirestoreQuery from './createFirestoreQuery';
import { CommunityRaw } from './types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useGetCommunityInfoQuery = ({
  communityIdentifiers,
}: {
  communityIdentifiers: string[];
}) => {
  const { isSignedIn } = useSignInStatus();
  const client = useQueryClient();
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
    enabled: isSignedIn && communityIdentifiers.length > 0,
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
  useEffect(() => {
    if (communityIdentifiers.length === 0) return;
    const snapshot = firestore()
      .collection('communities')
      .where('community_identifier', 'in', communityIdentifiers);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const communities = doc?.docs || [];
      const newData = communities.map((data) => {
        const community = data.data() as CommunityRaw;
        const parsedCommunity = transformCommunity(community);
        return parsedCommunity;
      });
      client.setQueryData(QueryKeyGenerator.CommunityInfo(), () => {
        return newData;
      });
    });

    return () => {
      unsubscribe();
    };
  }, [client, communityIdentifiers]);
  return communityInfoQuery;
};

export default useGetCommunityInfoQuery;
