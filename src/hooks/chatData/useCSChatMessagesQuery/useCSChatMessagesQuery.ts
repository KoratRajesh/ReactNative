import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import useRoomMessageSubscription from './useRoomMessageSubscription';

import { getIsOnSameDay, Logger, QueryKeyGenerator } from '@utils';
import { transformRawMessage } from '../utils';
import { createSingleReadQuery } from './utils';

import type { MessageRaw, UserSentMessage } from '@types';
import type { Args, CSChatRoomMessage } from './types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useCSChatMessagesQuery = ({ chatRoomId, mediaPreviewWidth }: Args) => {
  const { isSignedIn } = useSignInStatus();

  // TODO: Update stale time and cache time to minimum when storage layer is added.
  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.CSChatMessages(chatRoomId ?? '-1'),
    queryFn: async ({ pageParam }) => {
      if (!chatRoomId) {
        throw new Error('chatRoomId is not defined or null.');
      }

      const beforeMessage = pageParam as UserSentMessage | undefined;
      const firestoreQuery = createSingleReadQuery({
        beforeMessage,
        chatRoomId,
        requestedListSize: MESSAGES_BATCH_SIZE,
      });

      const snapshot = await firestoreQuery.get();
      const parsedMessages: CSChatRoomMessage[] = [];

      // /**
      //  * Messages are iterated in descending order since latest messages come first and
      //  * old messages come last.
      //  */
      let nextMessageTime = beforeMessage ? beforeMessage.createdAt : null;
      if (snapshot && snapshot.docs) {
        for (let index = 0; index < snapshot.docs.length; index++) {
          const doc = snapshot.docs[index];
          const messageRaw = doc.data() as MessageRaw;

          const currentMessageTime = messageRaw.created_at;
          const isOnSameDay = nextMessageTime
            ? getIsOnSameDay(nextMessageTime, currentMessageTime)
            : false;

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
          if (
            nextMessageTime &&
            (messageRaw.type === 'humor_match_card' ||
              (index !== 0 && !isOnSameDay))
          ) {
            parsedMessages.push({
              type: 'dateStamp',
              time: nextMessageTime,
            });
          }
          nextMessageTime = currentMessageTime;

          const parsedMessage = transformRawMessage({
            rawMessage: messageRaw,
          }) as UserSentMessage;
          if (parsedMessage) {
            parsedMessages.push(parsedMessage);
          }
        }
      }

      return parsedMessages;
    },
    enabled: isSignedIn && !!chatRoomId,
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
     * After calling `fetchPreviousPage`:
     * pages -> [['sent second', 'sent first'], ['sent fourth', 'sent third']]
     */
    getNextPageParam: (lastBatch: CSChatRoomMessage[]) => {
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];
        if (firstMessage.type === 'dateStamp') {
          return;
        }

        return firstMessage;
      }
    },
    onError: () => {
      Logger.error({
        error: new Error(
          `Failed to fetch CS chat room messages for ${chatRoomId}`
        ),
      });
    },
  });

  useRoomMessageSubscription({
    chatRoomId,
    mediaPreviewWidth,
  });

  return chatMessagesQuery;
};

export default useCSChatMessagesQuery;
