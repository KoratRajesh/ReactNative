import type { Message, MessageRaw } from '@types';
import {
  addNewMessageToPages,
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';

import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
import type { useRoomMessageSubscriptionArgs } from './types';
import { useSignInStatus } from '../../auth';

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const useRoomMessageSubscription = ({
  chatRoomId,
  mediaPreviewWidth,
}: useRoomMessageSubscriptionArgs) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isSignedIn && chatRoomId) {
      const query = firestore()
        .collection('support-chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('updated_at', '>=', 0);

      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.CSChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot)
          snapshot.docChanges().forEach((changedSnapshot) => {
            const messageUpdateRaw = changedSnapshot.doc.data() as MessageRaw;

            const messageUpdate = transformRawMessage({
              rawMessage: messageUpdateRaw,
            });

            if (messageUpdate) {
              const latestMessage = updatedPages[0][0];

              // Delete message if update (`messageUpdate`) has `isDeleted` flag as true.
              if (messageUpdate.isDeleted) {
                const { pages: updatedPagesList } = deleteMessageFromPages(
                  messageUpdate.messageId,
                  updatedPages
                );

                updatedPages = updatedPagesList;
              }
              // Add to page if message is new.
              else if (
                latestMessage &&
                latestMessage.type !== 'dateStamp' &&
                messageUpdate.createdAt > latestMessage.createdAt &&
                messageUpdate.messageId !== latestMessage.messageId
              ) {
                updatedPages = addNewMessageToPages(
                  messageUpdate,
                  updatedPages
                );
              }
              // Otherwise, update the message in query cache.
              else {
                updatedPages = updateMessageInPages(
                  messageUpdate,
                  updatedPages
                );
              }

              queryClient.setQueryData(queryKey, {
                ...currentQueryData,
                pages: updatedPages,
              });
            }
          });
      });

      return unsubscribe;
    }
  }, [chatRoomId, isSignedIn, queryClient, mediaPreviewWidth]);
};

export default useRoomMessageSubscription;
