import type { Message, MessageRaw } from '@types';
import { 
  addOrUpdateMessageToRxDB, 
  deleteMessageFromRxDB, 
  getMessageSnapshotByChatroomId 
} from '@db';
import {
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';

import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
// import { useRealm } from '@realm/react'; // Replaced with RxDB
import { useSignInStatus } from '../../auth';

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const time = Date.now();
const useRoomMessageSubscription = (chatRoomId: string) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isSignedIn) {
      // Set up RxDB snapshot subscription for reactive UI updates
      const rxdbSnapshot = getMessageSnapshotByChatroomId({
        chatroomId: chatRoomId,
        limit: 100
      });

      const rxdbUnsubscribe = rxdbSnapshot.subscribe((rxdbMessages) => {
        const queryKey = QueryKeyGenerator.ChatMessages(chatRoomId);
        const currentQueryData = queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        
        if (currentQueryData && rxdbMessages.length > 0) {
          // Transform RxDB documents to Message objects
          const transformedMessages = rxdbMessages.map(doc => {
            try {
              return JSON.parse(doc.chatMessage) as Message;
            } catch {
              return null;
            }
          }).filter(Boolean) as Message[];

          // Update React Query cache with RxDB data
          queryClient.setQueryData(queryKey, {
            ...currentQueryData,
            pages: [transformedMessages, ...currentQueryData.pages.slice(1)]
          });
        }
      });

      const query = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('updated_at', '>', time);

      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot(async (snapshot) => {
        const queryKey = QueryKeyGenerator.ChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot)
          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw = changedSnapshot.doc.data() as MessageRaw;

            const messageUpdate = transformRawMessage({
              rawMessage: messageUpdateRaw,
            });

            if (messageUpdate) {
              const latestMessage = updatedPages[0][0];

              // Delete message if update (`messageUpdate`) has `isDeleted` flag as true.
              if (
                messageUpdate.isDeleted ||
                changedSnapshot.type === 'removed'
              ) {
                const { pages: updatedPagesList } = deleteMessageFromPages(
                  messageUpdate.messageId,
                  updatedPages
                );
                await deleteMessageFromRxDB({
                  database,
                  messageId: messageUpdate.messageId,
                });
                updatedPages = updatedPagesList;
              }

              // Add to page if message is new.
              else if (
                latestMessage.type !== 'dateStamp' &&
                changedSnapshot.type === 'added'
              ) {
                updatedPages = updateMessageInPages(
                  messageUpdate,
                  updatedPages
                );
                const dbMessage = {
                  chatMessage: JSON.stringify(messageUpdate),
                  chatroomId: chatRoomId,
                  createdAt: messageUpdate.createdAt,
                  messageId: messageUpdate.messageId,
                  status: 'sent',
                  type: messageUpdate.type,
                  updatedAt: messageUpdate.updatedAt,
                };
                await addOrUpdateMessageToRxDB({ database, message: dbMessage });
              }
              // Otherwise, update the message in query cache.
              else {
                updatedPages = updateMessageInPages(
                  messageUpdate,
                  updatedPages
                );
                const dbMessage = {
                  chatMessage: JSON.stringify(messageUpdate),
                  chatroomId: chatRoomId,
                  createdAt: messageUpdate.createdAt,
                  messageId: messageUpdate.messageId,
                  status: 'sent',
                  type: messageUpdate.type,
                  updatedAt: messageUpdate.updatedAt,
                };
                await addOrUpdateMessageToRxDB({ database, message: dbMessage });
              }
              // Otherwise, update the message in query cache.
              // else {
              //   updatedPages = updateMessageInPages(messageUpdate, updatedPages);
              // }
            }
          }

        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });
      });

      return () => {
        unsubscribe();
        rxdbUnsubscribe();
      };
    }
  }, [chatRoomId, isSignedIn, queryClient]);
};

export default useRoomMessageSubscription;
