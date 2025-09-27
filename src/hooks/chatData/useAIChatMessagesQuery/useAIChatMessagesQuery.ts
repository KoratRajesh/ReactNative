import type { DBMessage, Message, MessageRaw, UserSentMessage } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

import type { Args } from './types';
import Constants from 'expo-constants';
import { addMessagesToSQLite } from '@db';
import { createSingleReadQuery } from './utils';
import { transformRawMessage } from '../utils';
import useAIRoomMessageSubscription from './useAIRoomMessageSubscription';
import { useInfiniteQuery } from '@tanstack/react-query';
// import useChatRoomDetailsQuery from '../useChatRoomDetailsQuery';
import { useSQLiteContext } from 'expo-sqlite';
// import * as Crypto from 'expo-crypto';
import { useRef } from 'react';
import { useSignInStatus } from '../../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useAIChatMessagesQuery = ({ chatRoomId, conversationId }: Args) => {
  const messagesRef = useRef<Set<string>>(new Set<string>());
  const db = useSQLiteContext();
  const { isSignedIn } = useSignInStatus();

  // const { data } = useChatRoomDetailsQuery({ roomId: chatRoomId });
  // TODO: Update stale time and cache time to minimum when storage layer is added.
  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.AIChatMessages(chatRoomId, conversationId),
    queryFn: async ({ pageParam }) => {
      const beforeMessage = pageParam as UserSentMessage | undefined;
      const firestoreQuery = createSingleReadQuery({
        beforeMessage,
        chatRoomId,
        requestedListSize: MESSAGES_BATCH_SIZE,
        conversationId,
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
        // if (
        //   nextMessageTime &&
        //   (messageRaw.type === 'humor_match_card' ||
        //     (index !== 0 && !isOnSameDay))
        // ) {
        //   parsedMessages.push({
        //     type: 'dateStamp',
        //     time: nextMessageTime,
        //     messageId: Crypto.randomUUID(),
        //   });
        // }
        // nextMessageTime = currentMessageTime;

        const parsedMessage = transformRawMessage({
          rawMessage: messageRaw,
        });
        if (parsedMessage) {
          parsedMessages.push(parsedMessage);
          messagesRef.current.add(parsedMessage.messageId);
        }
        // if (
        //   messageRaw.type === 'match_compatibility_card' ||
        //   messageRaw.type == 'bff_match_card'
        // ) {
        //   parsedMessages.push({
        //     type: 'dateStamp',
        //     time: data?.createdOn ?? 0,
        //     messageId: Crypto.randomUUID(),
        //   });
        // }
      }
      const dbMessages = parsedMessages.map((m) => {
        return {
          chatMessage: JSON.stringify(m),
          chatroomId: chatRoomId,
          createdAt: m.type === 'dateStamp' ? m.time : m.createdAt,
          messageId: m.type === 'dateStamp' ? m.time.toString() : m.messageId,
          status: 'sent',
          type: m.type,
          updatedAt: m.type === 'dateStamp' ? m.time : m.updatedAt,
        } as DBMessage;
      });
      // Only insert messages that haven't been processed before
      const newMessages = dbMessages.filter(
        (msg) => !messagesRef.current.has(msg.messageId)
      );

      if (newMessages.length > 0) {
        addMessagesToSQLite(db, newMessages);
        // Update the ref to track processed messages
        newMessages.forEach((msg) => messagesRef.current.add(msg.messageId));
      }

      return parsedMessages ?? [];
    },
    staleTime: 0,

    enabled: isSignedIn,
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
    getNextPageParam: (lastBatch: Message[]) => {
      if (!lastBatch) return;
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
      console.log(error);
      Logger.error({
        error: new Error(
          `Failed to fetch chat room messages for ${chatRoomId}`
        ),
      });
      // const data = queryClient.getQueryData<InfiniteData<Message[]>>(
      //   QueryKeyGenerator.ChatMessages(chatRoomId)
      // );
      // if (!data) {
      //   database
      //     .get('messages')
      //     .query(
      //       Q.where('chatroom_id', Q.eq(chatRoomId)),
      //       Q.sortBy('created_at', Q.desc),
      //       Q.take(50)
      //     )
      //     .then((messages) => {
      //       const dbMessages = messages as DBMessage[];
      //       const messagesJson = dbMessages.map((m) =>
      //         JSON.parse(m.chatMessage)
      //       );
      //       queryClient.setQueryData<InfiniteData<Message[]>>(
      //         QueryKeyGenerator.ChatMessages(chatRoomId),
      //         () => {
      //           return {
      //             pageParams: [],
      //             pages: [[...messagesJson]],
      //           };
      //         }
      //       );
      //     });
      // }
    },
  });

  useAIRoomMessageSubscription(chatRoomId, conversationId, messagesRef);

  return chatMessagesQuery;
};

export default useAIChatMessagesQuery;
