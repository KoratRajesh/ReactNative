import { useEffect, useMemo, useRef } from 'react';
import {
  deleteMessageFromPages,
  transformRawMessage,
  updateMessageInPages,
} from '../utils';
import { saveLast20Messages } from './persistence';
import type { ChatRoomUser, DBMessage, Message, MessageRaw } from '@types';
import { InfiniteData } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../../auth';
import { AnalyticsManager, EventEnum } from '@managers';
import Constants from 'expo-constants';
import { useUserDetailsQuery } from '@hooks';
import { useBothUserDetails } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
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
  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const otherChatroomUser = useMemo(
    () =>
      userList?.filter(
        (user) => user.userId !== selfData?.userId
      ) as ChatRoomUser[],
    [userList, selfData]
  );
  const otherUserData = useMemo(
    () =>
      otherChatroomUser && otherChatroomUser.length > 0
        ? otherChatroomUser[0]
        : null,
    [otherChatroomUser]
  );
  const initialSequenceNumber = useRef(-1);
  const loggedMessageIds = useRef(new Set<string>());
  useEffect(() => {
    const otherUserId = otherUserData?.userId || 0;
    const getLastMessageOfOtherUser = async () => {
      try {
        const lastMessageSnapshot = await firestore()
          .collection('chatrooms_v2')
          .doc(chatRoomId)
          .collection('chats')
          .where('sender', '==', otherUserId)
          .orderBy('created_at', 'desc')
          .limit(1)
          .get();
        if (!lastMessageSnapshot.empty) {
          const lastMessageData =
            lastMessageSnapshot.docs[0].data() as MessageRaw;
          initialSequenceNumber.current = lastMessageData.sender_seq_num ?? 0;
        } else {
          initialSequenceNumber.current = 0;
        }
      } catch (error) {
        console.log('>>error', error);
      }
    };
    if (otherUserId) {
      getLastMessageOfOtherUser();
    } else {
      initialSequenceNumber.current = 0;
    }
  }, [chatRoomId, otherUserData?.userId, userData?.userId]);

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
              if (
                messageUpdate &&
                messageUpdate.type !== 'lastReadInfo' &&
                changedSnapshot.type === 'added' &&
                !loggedMessageIds.current.has(messageUpdate.messageId)
              ) {
                loggedMessageIds.current.add(messageUpdate.messageId);
                const serverTimestampDelta =
                  primitiveStorage.getNumber(
                    MetaInfoStorageKeys.ServerTimestampDelta
                  ) ?? 0;
                const rtt =
                  Date.now() +
                  serverTimestampDelta -
                  (messageUpdate.appsideTimestamp || 0);
                AnalyticsManager.logEvent({
                  eventType: EventEnum.Chatroom,
                  eventName: 'Send to Receive RTT',
                  properties: {
                    chatRoomId,
                    messageId: messageUpdate.messageId,
                    rtt,
                    type: 'receive',
                    receiveType:
                      userData?.userId === messageUpdate.senderId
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
                    userData?.userId === messageUpdate.senderId
                      ? 'self_render'
                      : 'other_user_render',
                });
                // console.log('>>here', messageUpdate, {
                //   eventType: EventEnum.Chatroom,
                //   eventName: 'Send to Receive RTT',
                //   properties: {
                //     chatRoomId,
                //     messageId: messageUpdate.messageId,
                //     rtt,
                //     type: 'receive',
                //     receiveType:
                //       userData?.userId === messageUpdate.senderId
                //         ? 'self_render'
                //         : 'other_user_render',
                //   },
                // });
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
                  if (
                    messageUpdate.senderId === otherUserData?.userId &&
                    messageUpdate.senderSeqNum !== undefined
                  ) {
                    const nextSequenceNumber =
                      initialSequenceNumber.current + 1;
                    console.log('>>seq', {
                      chatRoomId,
                      messageId: messageUpdate.messageId,
                      senderId: otherUserData?.userId,
                      expectedSequenceNumber: nextSequenceNumber,
                      receivedSequenceNumber: messageUpdate.senderSeqNum,
                    });
                    if (
                      initialSequenceNumber.current !== -1 &&
                      messageUpdate.senderSeqNum !== nextSequenceNumber
                    ) {
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.Chatroom,
                        eventName: 'Sequence Number Mismatch',
                        properties: {
                          chatRoomId,
                          messageId: messageUpdate.messageId,
                          senderId: otherUserData?.userId,
                          expectedSequenceNumber: nextSequenceNumber,
                          receivedSequenceNumber: messageUpdate.senderSeqNum,
                        },
                      });
                    }
                    initialSequenceNumber.current = messageUpdate.senderSeqNum;
                    //todo amir this is only for testing remove this after srinivas approves
                    AnalyticsManager.logEvent({
                      eventType: EventEnum.Chatroom,
                      eventName: 'Sequence Number',
                      properties: {
                        chatRoomId,
                        messageId: messageUpdate.messageId,
                        senderId: otherUserData?.userId,
                        receivedSequenceNumber: messageUpdate.senderSeqNum,
                        expectedSequenceNumber: nextSequenceNumber,
                      },
                    });
                  }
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
  }, [
    chatRoomId,
    isSignedIn,
    otherUserData?.userId,
    queryClient,
    userData?.userId,
  ]);
};

export default useRoomMessageSubscription;
