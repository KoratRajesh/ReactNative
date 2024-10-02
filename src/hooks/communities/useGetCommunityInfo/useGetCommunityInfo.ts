import { Community, CommunityRaw } from './types';
import { Logger, QueryKeyGenerator } from '@utils';

import Constants from 'expo-constants';
import createFirestoreQuery from './createFirestoreQuery';
import firestore from '@react-native-firebase/firestore';
import { getParsedResponses } from './getParsedResponses';
import { transformRawMessage } from '@hooks/chatData/utils';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../../auth';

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
  useEffect(() => {
    const snapshot = firestore()
      .collection('communities')
      .where('chatroom_identifier', 'in', communityIdentifiers);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const communities = doc.docs;
      const newData = communities.map((data) => {
        const community = data.data() as CommunityRaw;
        const parsedLastMessage = community.last_message_details
          ? transformRawMessage({ rawMessage: community.last_message_details })
          : null;
        const parsedCommunity = {
          activeCount: community.active_count,
          chatroomId: community.chatroom_id,
          chatroomIdentifier: community.chatroom_identifier,
          description: community.description,
          title: community.title,
          userPhotos: community.user_photos,
          lastMessageDetails: parsedLastMessage,
        } as Community;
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
