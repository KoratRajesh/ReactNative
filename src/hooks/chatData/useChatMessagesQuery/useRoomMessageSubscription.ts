import { useEffect } from 'react';
import {
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';
import { saveLast20Messages } from './persistence';
import type { Message, MessageRaw } from '@types';
import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useQueryClient } from '@providers';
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
      const query = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('updated_at', '>', time);

      const unsubscribe = query.onSnapshot(async (snapshot) => {
        const queryKey = QueryKeyGenerator.ChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot) {
          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw = changedSnapshot.doc.data() as MessageRaw;

            const messageUpdate = transformRawMessage({
              rawMessage: messageUpdateRaw,
            });

            if (messageUpdate) {
              if (
                ('isDeleted' in messageUpdate && messageUpdate.isDeleted) ||
                changedSnapshot.type === 'removed'
              ) {
                const { pages: updatedPagesList } = deleteMessageFromPages(
                  messageUpdate.messageId,
                  updatedPages
                );
                updatedPages = updatedPagesList;
              } else {
                updatedPages = updateMessageInPages(
                  messageUpdate,
                  updatedPages
                );
              }
            }
          }
        }

        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });

        if (updatedPages[0]) {
          saveLast20Messages(chatRoomId, updatedPages[0]);
        }
      });

      return () => {
        unsubscribe();
      };
    }
  }, [chatRoomId, isSignedIn, queryClient]);
};

export default useRoomMessageSubscription;
