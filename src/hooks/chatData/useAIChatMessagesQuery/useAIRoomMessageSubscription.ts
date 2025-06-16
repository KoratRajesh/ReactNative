import React, { useEffect } from 'react';
import { addOrUpdateMessageToRealm, deleteMessageFromRealm } from '@db';
import {
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';

import { InfiniteData } from '@tanstack/react-query';
import type { Message } from '@types';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';
import { useSignInStatus } from '../../auth';

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
// const time = Date.now();
const useAIRoomMessageSubscription = (
  chatRoomId: string,
  conversationId: string,
  messagesRef: React.RefObject<Set<string>>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  const realm = useRealm();
  useEffect(() => {
    if (isSignedIn) {
      const query = firestore()
        .collection('ai-chatrooms')
        .doc(chatRoomId)
        .collection('chats')
        .where('conversation_id', '==', conversationId);
      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot(async (snapshot) => {
        const queryKey = QueryKeyGenerator.AIChatMessages(
          chatRoomId,
          conversationId
        );
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot)
          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw = changedSnapshot.doc.data();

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
                deleteMessageFromRealm({
                  realm,
                  messageId: messageUpdate.messageId,
                });
                updatedPages = updatedPagesList;
              }

              // Add to page if message is new.
              else if (
                latestMessage &&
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
                addOrUpdateMessageToRealm({ realm, message: dbMessage });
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
                addOrUpdateMessageToRealm({ realm, message: dbMessage });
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
      };
    }
  }, [chatRoomId, isSignedIn, queryClient, messagesRef, realm, conversationId]);
};

export default useAIRoomMessageSubscription;
