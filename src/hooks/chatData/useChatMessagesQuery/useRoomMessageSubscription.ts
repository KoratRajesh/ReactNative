import { useEffect } from 'react';
import {
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';
import { saveLast20Messages } from './persistence';
import type { DBMessage, Message, MessageRaw } from '@types';
import { InfiniteData } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../../auth';
import { AnalyticsManager, EventEnum } from '@managers';
import Constants from 'expo-constants';
import { useUserDetailsQuery } from '@hooks';
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;
/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const time = Date.now();
const useRoomMessageSubscription = (chatRoomId: string) => {
  const { isSignedIn } = useSignInStatus();
  const { data: userData } = useUserDetailsQuery();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isSignedIn) {
      const query = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('updated_at', '>', time);

      AnalyticsManager.logEmbraceMessage(
        'FIRESTORE_LISTENER_ATTACHED',
        'info',
        {
          chatRoomId,
        }
      );

      const unsubscribe = query.onSnapshot(
        async (snapshot) => {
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
                const rtt = Date.now() - messageUpdate.createdAt;
                AnalyticsManager.logEvent({
                  eventType: EventEnum.Chatroom,
                  eventName: 'Send to Receive RTT',
                  properties: {
                    chatRoomId,
                    messageId: messageUpdate.messageId,
                    rtt,
                    type: 'receive',
                    receiveType:
                      userData?.userId === messageUpdate.sender
                        ? 'self_render'
                        : 'other_user_render',
                  },
                });
                AnalyticsManager.logEmbraceMessage(`RECEIVE_RTT`, 'info', {
                  chatRoomId,
                  messageId: messageUpdate.messageId,
                  rtt: rtt.toString(),
                  type: 'receive',
                  receiveType:
                    userData?.userId === messageUpdate.sender
                      ? 'self_render'
                      : 'other_user_render',
                });
              }

              if (messageUpdate) {
                const latestMessage = updatedPages[0][0];
                let dbMessage: DBMessage | null = null;
                // Delete message if update (`messageUpdate`) has `isDeleted` flag as true.
                if (
                  ('isDeleted' in messageUpdate && messageUpdate.isDeleted) ||
                  changedSnapshot.type === 'removed'
                ) {
                  const { pages: updatedPagesList } = deleteMessageFromPages(
                    messageUpdate.messageId,
                    updatedPages
                  );
                  updatedPages = updatedPagesList;
                } else if (messageUpdate.type === 'lastReadInfo') {
                  const { pages: pagesWithoutUpdate } = deleteMessageFromPages(
                    messageUpdate.messageId,
                    updatedPages
                  );

                  const newDbMessage: DBMessage = {
                    chatMessage: JSON.stringify(messageUpdate),
                    chatroomId: chatRoomId,
                    createdAt: messageUpdate.createdAt,
                    messageId: messageUpdate.messageId,
                    status: 'sent',
                    type: messageUpdate.type || '',
                    updatedAt: messageUpdate.updatedAt,
                    jsonMessage: messageUpdate,
                  };

                  let inserted = false;
                  const newPages = pagesWithoutUpdate.map((page) => [...page]);

                  for (let i = 0; i < newPages.length; i++) {
                    for (let j = 0; j < newPages[i].length; j++) {
                      const currentMsg = newPages[i][j];
                      if (
                        currentMsg &&
                        currentMsg.createdAt !== undefined &&
                        currentMsg.createdAt <= messageUpdate.createdAt
                      ) {
                        newPages[i].splice(j, 0, newDbMessage);
                        inserted = true;
                        break;
                      }
                    }
                    if (inserted) break;
                  }

                  if (!inserted && newPages.length > 0) {
                    newPages[newPages.length - 1].push(newDbMessage);
                  }

                  updatedPages = newPages;
                }
                // Add to page if message is new.
                else if (
                  latestMessage?.type !== 'dateStamp' &&
                  changedSnapshot.type === 'added'
                ) {
                  updatedPages = updateMessageInPages(
                    messageUpdate,
                    updatedPages
                  );
                  dbMessage = {
                    chatMessage: JSON.stringify(messageUpdate),
                    chatroomId: chatRoomId,
                    createdAt: messageUpdate.createdAt,
                    messageId: messageUpdate.messageId,
                    status: 'sent',
                    type: messageUpdate.type || '',
                    updatedAt: messageUpdate.updatedAt,
                    jsonMessage: messageUpdate,
                  };
                }
                // Otherwise, update the message in query cache.
                else {
                  updatedPages = updateMessageInPages(
                    messageUpdate,
                    updatedPages
                  );
                  dbMessage = {
                    chatMessage: JSON.stringify(messageUpdate),
                    chatroomId: chatRoomId,
                    createdAt: messageUpdate.createdAt,
                    messageId: messageUpdate.messageId,
                    status: 'sent',
                    type: messageUpdate.type || '',
                    updatedAt: messageUpdate.updatedAt,
                    jsonMessage: messageUpdate,
                  };
                }
                if (dbMessage) {
                  for (let i = 0; i < updatedPages.length; i++) {
                    const page = updatedPages[i];
                    let isUpdated = false;
                    for (let j = 0; j < page.length; j++) {
                      if (page[j].messageId === dbMessage.messageId) {
                        page[j] = dbMessage;
                        isUpdated = true;
                        break;
                      }
                    }
                    if (isUpdated) {
                      updatedPages[i] = page;
                      break;
                    }
                  }
                }
              }
            }
          }
          queryClient.setQueryData(queryKey, {
            ...currentQueryData,
            pages: updatedPages,
          });
          const parsedMessages: Message[] = [];
          for (
            let i = 0;
            i < updatedPages.length &&
            parsedMessages.length < MESSAGES_BATCH_SIZE;
            i++
          ) {
            const page = updatedPages[i];
            for (
              let j = 0;
              j < page.length && parsedMessages.length < MESSAGES_BATCH_SIZE;
              j++
            ) {
              if (page?.[j]?.jsonMessage) {
                parsedMessages.push(page[j].jsonMessage!);
              }
            }
          }
          if (parsedMessages.length) {
            saveLast20Messages(chatRoomId, parsedMessages);
          }
        },
        (error) => {
          console.log('>>here', error);
          AnalyticsManager.logEmbraceMessage(
            'FIRESTORE_LISTENER_ERROR',
            'error',
            {
              chatRoomId,
              error: error.message,
            }
          );
          Logger.error({ error });
        },
        //completionCallback
        () => {
          console.log('>>completionCallback');
        }
      );

      return () => {
        AnalyticsManager.logEmbraceMessage(
          'FIRESTORE_LISTENER_DETACHED',
          'info',
          {
            chatRoomId,
          }
        );
        unsubscribe();
      };
    }
  }, [chatRoomId, isSignedIn, queryClient, userData?.userId]);
};

export default useRoomMessageSubscription;
