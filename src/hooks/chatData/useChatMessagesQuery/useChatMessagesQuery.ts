import type { DBMessageV2, Message, MessageRaw, UserSentMessage } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { transformRawMessage } from '../utils';
import type { Args } from './types';
import { createSingleReadQuery } from './utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { useRef, useCallback } from 'react';
import { useSignInStatus } from '../../auth';
import useRoomMessageSubscription from './useRoomMessageSubscription';
import { saveLast20Messages, getLast20Messages } from './persistence';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useChatMessagesQuery = ({ chatRoomId, enabled = true }: Args) => {
  const messagesRef = useRef<Set<string>>(new Set<string>());
  const { isSignedIn } = useSignInStatus();

  const getPlaceholderData = useCallback(() => {
    const cachedMessages = getLast20Messages(chatRoomId);
    if (cachedMessages && cachedMessages.length > 0) {
      // Helper function to check if two timestamps are on the same day
      const isSameDay = (timestamp1: number, timestamp2: number): boolean => {
        const date1 = new Date(timestamp1);
        const date2 = new Date(timestamp2);
        return (
          date1.getFullYear() === date2.getFullYear() &&
          date1.getMonth() === date2.getMonth() &&
          date1.getDate() === date2.getDate()
        );
      };

      const initialData = {
        pages: [
          cachedMessages.map((m, index) => {
            const currentTimestamp =
              m.type === 'dateStamp' && 'time' in m
                ? m.time
                : 'createdAt' in m
                ? m.createdAt
                : 0;

            // Determine if this is a new day
            let isNewDay = false;
            if (index === cachedMessages.length - 1) {
              // Last message (oldest) - mark as new day
              isNewDay = true;
            } else {
              const nextMessage = cachedMessages[index + 1];
              const nextTimestamp =
                nextMessage.type === 'dateStamp' && 'time' in nextMessage
                  ? nextMessage.time
                  : 'createdAt' in nextMessage
                  ? nextMessage.createdAt
                  : 0;

              if (currentTimestamp && nextTimestamp) {
                isNewDay = !isSameDay(currentTimestamp, nextTimestamp);
              }
            }

            return {
              chatMessage: JSON.stringify(m),
              jsonMessage: m,
              chatroomId: chatRoomId,
              createdAt: currentTimestamp,
              messageId:
                m.type === 'dateStamp' && 'time' in m
                  ? m.time?.toString()
                  : 'messageId' in m
                  ? m.messageId
                  : '',
              status: 'sent',
              type: m.type,
              updatedAt:
                m.type === 'dateStamp' && 'time' in m
                  ? m.time
                  : 'updatedAt' in m
                  ? m.updatedAt
                  : 0,
              isNewDay,
            } as DBMessageV2;
          }),
        ],
        pageParams: [undefined],
      };
      return initialData;
    }
    return undefined;
  }, [chatRoomId]);

  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.ChatMessages(chatRoomId),
    queryFn: async ({ pageParam }) => {
      const beforeMessage = pageParam as UserSentMessage | undefined;
      const firestoreQuery = createSingleReadQuery({
        beforeMessage,
        chatRoomId,
        requestedListSize: MESSAGES_BATCH_SIZE,
      });

      const snapshot = await firestoreQuery.get();
      const parsedMessages: Message[] = [];
      if (snapshot.metadata.fromCache) {
        throw Error('getting from cache');
      }
      /**
       * Messages are iterated in descending order since latest messages come first and
       * old messages come last.
       */
      // let nextMessageTime = beforeMessage ? beforeMessage.createdAt : null;
      if (snapshot && snapshot.docs) {
        for (let index = 0; index < snapshot.docs.length; index++) {
          const doc = snapshot.docs[index];
          const messageRaw = doc.data() as MessageRaw;

          // const currentMessageTime = messageRaw.created_at;
          // const isOnSameDay = nextMessageTime
          //   ? getIsOnSameDay(nextMessageTime, currentMessageTime)
          //   : false;

          /**
           * This block appends an extra object representing day breaks in messages if the
           * current message was the first to be sent on a new day.
           *
           * If the current message is "humor match card", it is the first message in the
           * chatroom. The first exchanged message comes after this message. So, if a
           * message exists after humor match card, the date of first message also needs to
           * be displayed.
           *
           * The second check ensures that timestamp data is added only if current message
           * is not last in the chatroom and the current and next message are sent on
           * different days.
           */

          const parsedMessage = transformRawMessage({
            rawMessage: messageRaw,
          });
          parsedMessage;
          if (parsedMessage) {
            parsedMessages.push(parsedMessage);
            messagesRef.current.add(parsedMessage.messageId);
          }
        }
      }

      if (parsedMessages.length > 0 && !pageParam) {
        saveLast20Messages(chatRoomId, parsedMessages);
      }

      // Helper function to check if two timestamps are on the same day
      const isSameDay = (timestamp1: number, timestamp2: number): boolean => {
        const date1 = new Date(timestamp1);
        const date2 = new Date(timestamp2);
        return (
          date1.getFullYear() === date2.getFullYear() &&
          date1.getMonth() === date2.getMonth() &&
          date1.getDate() === date2.getDate()
        );
      };

      return parsedMessages.map((m, index) => {
        const currentTimestamp =
          m.type === 'dateStamp' && 'time' in m
            ? m.time
            : 'createdAt' in m
            ? m.createdAt
            : 0;

        // Determine if this is a new day
        // Since messages are in descending order (newest first), we compare with the next message
        let isNewDay = false;
        if (index === parsedMessages.length - 1) {
          // Last message in this batch (oldest in this batch) - mark as new day
          isNewDay = true;
        } else {
          const nextMessage = parsedMessages[index + 1];
          const nextTimestamp =
            nextMessage.type === 'dateStamp' && 'time' in nextMessage
              ? nextMessage.time
              : 'createdAt' in nextMessage
              ? nextMessage.createdAt
              : 0;

          // If current message and next message are on different days, mark as new day
          if (currentTimestamp && nextTimestamp) {
            isNewDay = !isSameDay(currentTimestamp, nextTimestamp);
          }
        }

        return {
          chatMessage: JSON.stringify(m),
          jsonMessage: m,
          chatroomId: chatRoomId,
          createdAt: currentTimestamp,
          messageId:
            m.type === 'dateStamp' && 'time' in m
              ? m.time?.toString()
              : 'messageId' in m
              ? m.messageId
              : '',
          status: 'sent',
          type: m.type,
          updatedAt:
            m.type === 'dateStamp' && 'time' in m
              ? m.time
              : 'updatedAt' in m
              ? m.updatedAt
              : 0,
          isNewDay,
        } as DBMessageV2;
      });
    },
    staleTime: 0,
    placeholderData: getPlaceholderData,
    enabled: isSignedIn && enabled,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

    /**
     * In a chatroom, the most recent messages of given size are fetched. And for older
     * messages, those are fetched separately. Going by this model, the hook API should
     * call `fetchPreviousPage`. However, `fetchNextPage` is called instead because
     * Firestore returns the message batch in descending order. And on the UI layer, the
     * messages need not be sorted in reverse fashion to display the most recent message
     * first. The list takes care of all that. So, extra work of reversing the messages
     * list is avoided.
     *
     * Since the messages are now stored in descending order, the previous batch of
     * message should come after the current batch. And since the previous messages batch
     * is coming after (and not before), it needs to be loaded via `fetchNextPage`.
     *
     * Before calling `fetchNextPage`:
     * pages -> [['sent fourth', 'sent third']]
     *
     * After calling `fetchNextPage`:
     * pages -> [['sent fourth', 'sent third'], ['sent second', 'sent first']]
     *
     * If the functions assigned to `getPreviousPageParam` and `getNextPageParam` are
     * switched, calling `fetchPreviousPage` will put the old batch before the current
     * batch which isn't the correct order. See this example:
     *
     * Before calling `fetchPreviousPage`:
     * pages -> [['sent fourth', 'sent third']]
     *
     * After calling `fetchNextPage`:
     * pages -> [['sent second', 'sent first'], ['sent fourth', 'sent third']]
     */
    getNextPageParam: (lastBatch: DBMessageV2[]) => {
      if (!lastBatch) return;
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];

        if (
          firstMessage.type === 'dateStamp' ||
          firstMessage.type === 'humorMatch'
        ) {
          return;
        }

        return firstMessage.jsonMessage as UserSentMessage;
      }
    },

    onError: (error) => {
      console.log(error);
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Firestore Read Failure',
        properties: {
          chatRoomId,
          error: error instanceof Error ? error.message : String(error),
        },
      });
      AnalyticsManager.logEmbraceMessage(`FIRESTORE_READ_FAILURE`, 'error', {
        chatRoomId,
        error: error instanceof Error ? error.message : String(error),
      });
      Logger.error({
        error: new Error(
          `Failed to fetch chat room messages for ${chatRoomId}`
        ),
      });
    },
  });

  // Placeholder data is automatically updated by:
  // 1. queryFn when fetching fresh data (line 112: saveLast20Messages)
  // 2. useRoomMessageSubscription when real-time updates occur (line 76: saveLast20Messages)

  useRoomMessageSubscription(chatRoomId);

  return chatMessagesQuery;
};

export default useChatMessagesQuery;
