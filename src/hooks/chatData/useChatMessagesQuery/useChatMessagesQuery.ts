import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import useRoomMessageSubscription from './useRoomMessageSubscription';

import { createSingleReadQuery } from './utils';
import { transformRawMessage } from '../utils';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Args } from './types';
import type { Message, MessageRaw, UserSentMessage } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;
const DAY_DURATION_IN_MS = 24 * 60 * 60 * 1000;

const useChatMessagesQuery = ({ chatRoomId }: Args) => {
  const { isSignedIn } = useSignInStatus();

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
      let nextMessageDate = beforeMessage
        ? new Date(beforeMessage.createdAt)
        : null;

      for (let index = 0; index < snapshot.docs.length; index++) {
        const doc = snapshot.docs[index];
        const messageRaw = doc.data() as MessageRaw;

        /**
         * This block appends an extra object representing day breaks in messages if the
         * current message was the first to be sent on a new day.
         */
        const currentMessageDate = new Date(messageRaw.created_at);
        const isOnSameDay = nextMessageDate
          ? nextMessageDate.getDate() === currentMessageDate.getDate() &&
            nextMessageDate.getTime() - currentMessageDate.getTime() <
              DAY_DURATION_IN_MS
          : false;

        /**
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
          messageRaw.type === 'humor_match_card' ||
          (index !== 0 && !isOnSameDay)
        ) {
          if (nextMessageDate) {
            parsedMessages.push({
              type: 'dateStamp',
              time: nextMessageDate.getTime(),
            });
          }
        }
        nextMessageDate = currentMessageDate;

        /**
         * TODO: Add another key `sendStatus` = 'sent' ('sending' | 'sent' | 'failed') in
         * MessageBase interface.
         */
        const parsedMessage = transformRawMessage(messageRaw);
        if (parsedMessage) {
          parsedMessages.push(parsedMessage);
        }
      }

      return parsedMessages;
    },
    enabled: isSignedIn,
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
    getPreviousPageParam: () => undefined,
    getNextPageParam: (lastBatch: Message[]) => {
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];
        switch (firstMessage.type) {
          /**
           * `dateStamp` because it isn't provided by the server as a separate message. It
           * is created artificially (if required) when messages are transformed and
           * added.
           *
           * `humorMatch` because it is the first message in a chatroom and there's no
           * message before that.
           */
          case 'dateStamp':
          case 'humorMatch':
            return;
        }

        return firstMessage;
      }
    },
    onError: (error) => {
      Logger.error({
        error: new Error(
          `Failed to fetch chat room messages for ${chatRoomId}`,
          { cause: error }
        ),
      });
    },
  });

  useRoomMessageSubscription(chatRoomId);

  /**
   * TODO: Create a mutation hook that adds message to the beginning of the list (in the
   * first page of pages array) when message is sent.
   */

  return chatMessagesQuery;
};

export default useChatMessagesQuery;
