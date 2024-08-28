import { ChatAssistantResponse, ChatAssistantResponseRaw } from './types';
import { Logger, QueryKeyGenerator } from '@utils';
import {
  addResponseToList,
  getParsedResponses,
  modifyResponseInList,
  removeResponseFromList,
} from './parsingUtils';

import Constants from 'expo-constants';
import createFirestoreQuery from './firestoreQuery';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useAIChatAssistantMessagesQuery = ({
  chatroomId,
  sessionId,
}: {
  chatroomId: string;
  sessionId: string;
}) => {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  /**
   * Reads data from Firebase only once and caches it. Change listener to it is created
   * inside useEffect.
   *
   * TODO: Reduce stale time and cache time when storage layer is added.
   */
  const chatListQuery = useQuery({
    queryKey: QueryKeyGenerator.AIAssistantMessages(chatroomId, sessionId),
    queryFn: async () => {
      if (!userId) {
        throw new Error('Failed to obtain user ID');
      }

      const query = createFirestoreQuery({
        chatroomId,
        sessionId,
      });

      const collectionSnapshot = await query.get();
      if (collectionSnapshot.metadata.fromCache) {
        throw Error('getting from cache');
      }
      const responseList = getParsedResponses({
        rawCollection: collectionSnapshot,
      });
      console.log('response list', responseList);
      return responseList;
    },
    // initialData: getInitialDataFromDB(
    //   database,
    //   chatListType,
    //   chatRoomTypeValue
    // ),
    enabled: isSignedIn && !!userId,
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

  /**
   * Attaches listener to Firestore changes and updates the query cache. All components
   * consuming the query will be re-rendered on cache update.
   */
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isSignedIn && userId) {
      const firestoreQuery = createFirestoreQuery({
        chatroomId,
        sessionId,
      });

      /**
       * Listens to changes to individual chatroom (new additions or updates in existing
       * ones) and inserts/re-orders those chatrooms at the correct position in the list.
       *
       * @remarks
       * When an updated chatroom is received, a new object is re-created for that
       * particular chatroom for reasons related to immutability. No new object is created
       * for other chatrooms in the list. The new chatroom object replaces the old one and
       * is inserted at the correct position.
       */
      const unsubscribe = firestoreQuery.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.AIAssistantMessages(
          chatroomId,
          sessionId
        );
        if (snapshot)
          // TODO: Handle cases of archived/deleted chatrooms.
          snapshot.docChanges().forEach(async (changedSnapshot) => {
            const updatedResponseRaw =
              changedSnapshot.doc.data() as ChatAssistantResponseRaw;
            const parsedResponse: ChatAssistantResponse = {
              chatroomId: updatedResponseRaw.chatroom_id,
              content: {
                image: updatedResponseRaw.content.image,
                text: updatedResponseRaw.content.text,
              },
              createdAt: updatedResponseRaw.created_at,
              messageId: updatedResponseRaw.message_id,

              sender: updatedResponseRaw.sender,
              sessionId: updatedResponseRaw.session_id,
              updatedAt: updatedResponseRaw.updated_at,
            };
            if (changedSnapshot.type === 'added') {
              const currentData = queryClient.getQueryData(
                queryKey
              ) as ChatAssistantResponse[];

              const responseMap = addResponseToList({
                item: parsedResponse,
                responseList: currentData ?? [],
              });
              queryClient.setQueryData(queryKey, [...responseMap]);
            } else if (changedSnapshot.type === 'modified') {
              const currentData = queryClient.getQueryData(
                queryKey
              ) as ChatAssistantResponse[];
              const responseMap = modifyResponseInList({
                item: parsedResponse,
                responseList: currentData ?? [],
              });
              queryClient.setQueryData(queryKey, [...responseMap]);
            } else if (changedSnapshot.type === 'removed') {
              const currentData = queryClient.getQueryData(
                queryKey
              ) as ChatAssistantResponse[];
              const responseMap = removeResponseFromList({
                item: parsedResponse,
                responseList: currentData ?? [],
              });
              if (responseMap)
                queryClient.setQueryData(queryKey, [...responseMap]);
            }
          });
      });

      return () => {
        unsubscribe();
      };
    }
  }, [chatroomId, isSignedIn, queryClient, sessionId, userId]);

  return chatListQuery;
};

export default useAIChatAssistantMessagesQuery;
