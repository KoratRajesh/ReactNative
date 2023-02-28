import { useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import { InfiniteData } from '@tanstack/react-query';

import { useSignInStatus } from '../../auth';
import { useQueryClient } from '@providers';

import { transformRawMessage } from '../utils';
import { QueryKeyGenerator } from '@utils';

import type { Message, MessageRaw } from '@types';

const DAY_DURATION_IN_MS = 24 * 60 * 60 * 1000;

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const useRoomMessageSubscription = (chatRoomId: string) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isSignedIn) {
      const query = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('updated_at', '>=', 0);

      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot((snapshot) => {
        const queryKey = QueryKeyGenerator.ChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        const updatedPages = [...currentQueryData.pages];
        snapshot.docChanges().forEach((changedSnapshot) => {
          const messageUpdateRaw = changedSnapshot.doc.data() as MessageRaw;
          const messageUpdate = transformRawMessage(messageUpdateRaw);

          if (messageUpdate) {
            const latestMessage = updatedPages[0][0];

            // Delete message if update (`messageUpdate`) has `isDeleted` flag as true.
            if (messageUpdate.isDeleted) {
              let pageIndex = -1;
              let messageIndex = -1;

              // Find indices of the deleted message in cache.
              pageLoop: for (
                let currPageIndex = 0;
                currPageIndex < updatedPages.length;
                currPageIndex++
              ) {
                const currentPage = updatedPages[currPageIndex];
                for (
                  let currItemIndex = 0;
                  currItemIndex < currentPage.length;
                  currItemIndex++
                ) {
                  const currentMessage = currentPage[currItemIndex];
                  if (
                    currentMessage.type !== 'dateStamp' &&
                    currentMessage.messageId === messageUpdate.messageId
                  ) {
                    pageIndex = currPageIndex;
                    messageIndex = currItemIndex;
                    break pageLoop;
                  }
                }
              }

              /**
               * Ignore and don't update cache if the indices aren't found (message might
               * be deleted in a page/batch not loaded in the query cache).
               */
              if (pageIndex === -1 && messageIndex === -1) {
                return;
              }

              // Delete message.
              updatedPages[pageIndex] = updatedPages[pageIndex].filter(
                (message) => {
                  if (message.type !== 'dateStamp') {
                    return message.messageId !== messageUpdate.messageId;
                  }

                  return true;
                }
              );

              /**
               * Delete timestamp message (if exists before deleted message) in cases
               * wherever applicable.
               */
              let prevMessagePageIndex = -1;
              let prevMessageIndex = -1;
              if (
                messageIndex === updatedPages[pageIndex].length - 1 &&
                pageIndex < updatedPages.length - 1
              ) {
                prevMessageIndex = 0;
                prevMessagePageIndex = pageIndex + 1;
              } else if (messageIndex < updatedPages[pageIndex].length - 1) {
                prevMessageIndex = messageIndex;
                prevMessagePageIndex = pageIndex;
              }

              if (prevMessageIndex !== -1 && prevMessagePageIndex !== -1) {
                const prevMessage =
                  updatedPages[prevMessagePageIndex][prevMessageIndex];

                if (messageIndex === 0 && pageIndex === 0) {
                  /**
                   * If the updated/deleted message is topmost message and previous
                   * message is timestamp, delete the previous message.
                   */
                  if (prevMessage.type === 'dateStamp') {
                    updatedPages[prevMessagePageIndex] = updatedPages[
                      prevMessagePageIndex
                    ].filter((_, index) => {
                      return index !== prevMessageIndex;
                    });
                  }
                } else {
                  /**
                   * Delete message before the updated/deleted one if both previous and
                   * next messages are timestamps.
                   */
                  let nextMessagePageIndex = -1;
                  let nextMessageIndex = -1;
                  if (messageIndex === 0 && pageIndex > 0) {
                    nextMessageIndex = updatedPages[pageIndex - 1].length - 1;
                    nextMessagePageIndex = pageIndex - 1;
                  } else if (messageIndex > 0) {
                    nextMessageIndex = messageIndex - 1;
                    nextMessagePageIndex = pageIndex;
                  }

                  if (nextMessageIndex !== -1 && nextMessagePageIndex !== -1) {
                    const nextMessage =
                      updatedPages[nextMessagePageIndex][nextMessageIndex];

                    if (
                      prevMessage.type === 'dateStamp' &&
                      nextMessage.type === 'dateStamp'
                    ) {
                      updatedPages[prevMessagePageIndex] = updatedPages[
                        prevMessagePageIndex
                      ].filter((_, index) => {
                        return index !== prevMessageIndex;
                      });
                    }
                  }
                }
              }
            }
            // Add to page if message is new.
            else if (
              latestMessage.type !== 'dateStamp' &&
              messageUpdate.createdAt > latestMessage.createdAt
            ) {
              // Check if the update (`messageUpdate`) is first message of present day.
              const latestMessageDate = new Date(latestMessage.createdAt);
              const messageUpdateDate = new Date(messageUpdate.createdAt);

              const isOnSameDay =
                latestMessageDate.getDate() === messageUpdateDate.getDate() &&
                latestMessageDate.getTime() - messageUpdateDate.getTime() <
                  DAY_DURATION_IN_MS;

              /**
               * Create and include timestamp message in new messages if the update is
               * first message of present day.
               */
              const newMessagesList: Message[] = [messageUpdate];
              if (!isOnSameDay) {
                newMessagesList.push({
                  time: messageUpdate.createdAt,
                  type: 'dateStamp',
                });
              }

              updatedPages[0] = [...newMessagesList, ...updatedPages[0]];
            }
            // Otherwise, update the message in query cache.
            else {
              pageLoop: for (let page = 0; page < updatedPages.length; page++) {
                const currentPage = updatedPages[page];
                for (
                  let itemIndex = 0;
                  itemIndex < currentPage.length;
                  itemIndex++
                ) {
                  const currentMessage = currentPage[itemIndex];
                  if (
                    currentMessage.type !== 'dateStamp' &&
                    currentMessage.messageId === messageUpdate.messageId
                  ) {
                    updatedPages[page] = [...updatedPages[page]];
                    updatedPages[page][itemIndex] = messageUpdate;
                    break pageLoop;
                  }
                }
              }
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
  }, [chatRoomId, isSignedIn, queryClient]);
};

export default useRoomMessageSubscription;
