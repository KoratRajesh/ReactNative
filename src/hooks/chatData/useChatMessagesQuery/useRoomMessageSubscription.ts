import React, { useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import { InfiniteData } from '@tanstack/react-query';

import { useSignInStatus } from '../../auth';
import { useDatabase, useQueryClient } from '@providers';

import {
  addNewMessageToPages,
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';
import { QueryKeyGenerator } from '@utils';

import type { Message, MessageRaw } from '@types';
import {
  // addMessagesToDB,
  addMessageToDB,
  removeMessageFromDB,
} from '../useChatListQuery/utils';

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const useRoomMessageSubscription = (
  chatRoomId: string,
  mediaPreviewWidth: number,
  messagesRef: React.RefObject<Set<string>>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  const database = useDatabase();
  useEffect(() => {
    if (isSignedIn) {
      const query = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats');

      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot(async (snapshot) => {
        const queryKey = QueryKeyGenerator.ChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        snapshot.docChanges().forEach(async (changedSnapshot) => {
          const messageUpdateRaw = changedSnapshot.doc.data() as MessageRaw;

          const messageUpdate = transformRawMessage({
            rawMessage: messageUpdateRaw,
          });

          if (messageUpdate) {
            const latestMessage = updatedPages[0][0];

            // Delete message if update (`messageUpdate`) has `isDeleted` flag as true.
            if (messageUpdate.isDeleted || changedSnapshot.type === 'removed') {
              const { pages: updatedPagesList } = deleteMessageFromPages(
                messageUpdate.messageId,
                updatedPages
              );

              updatedPages = updatedPagesList;
            }
            // Add to page if message is new.
            else if (
              latestMessage.type !== 'dateStamp' &&
              messageUpdate.createdAt > latestMessage.createdAt &&
              messageUpdate.messageId !== latestMessage.messageId
            ) {
              updatedPages = addNewMessageToPages(messageUpdate, updatedPages);
            }
            // Otherwise, update the message in query cache.
            else {
              updatedPages = updateMessageInPages(messageUpdate, updatedPages);
            }

            if (messageUpdate.isDeleted || changedSnapshot.type === 'removed') {
              removeMessageFromDB({
                database,
                messageId: messageUpdate.messageId,
              });
            } else {
              await addMessageToDB({
                database,
                message: messageUpdate,
                chatroomId: chatRoomId,
                messagesRef: messagesRef,
              });
            }
          }
        });

        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });
      });

      return unsubscribe;
    }
  }, [
    chatRoomId,
    isSignedIn,
    queryClient,
    mediaPreviewWidth,
    database,
    messagesRef,
  ]);
};

export default useRoomMessageSubscription;
