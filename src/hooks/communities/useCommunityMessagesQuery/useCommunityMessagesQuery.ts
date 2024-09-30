import { Logger, QueryKeyGenerator } from '@utils';
import type { Message, MessageRaw, UserSentMessage } from '@types';

import Constants from 'expo-constants';
import { createSingleReadQueryForCommunity } from './utils';
import { transformRawMessage } from '@hooks/chatData/utils';
import useCommunityRoomMessageSubscription from './useCommunityRoomMessageSubscription';
import { useInfiniteQuery } from '@tanstack/react-query';
// import * as Crypto from 'expo-crypto';
import { useRef } from 'react';
import { useSignInStatus } from '../../auth';

// import useChatRoomDetailsQuery from '../useChatRoomDetailsQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useCommunityMessagesQuery = ({ chatroomId }: { chatroomId: string }) => {
  const messagesRef = useRef<Set<string>>(new Set<string>());

  const { isSignedIn } = useSignInStatus();

  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.CommunityChatMessages(chatroomId),
    queryFn: async ({ pageParam }) => {
      const beforeMessage = pageParam as UserSentMessage | undefined;
      const firestoreQuery = createSingleReadQueryForCommunity({
        beforeMessage,
        chatroomId,
        requestedListSize: MESSAGES_BATCH_SIZE,
      });

      const snapshot = await firestoreQuery.get();
      const parsedMessages: Message[] = [];

      for (let index = 0; index < snapshot.docs.length; index++) {
        const doc = snapshot.docs[index];
        const messageRaw = doc.data() as MessageRaw;

        const parsedMessage = transformRawMessage({
          rawMessage: messageRaw,
        });
        if (parsedMessage) {
          parsedMessages.push(parsedMessage);
          messagesRef.current.add(parsedMessage.messageId);
        }
      }

      return parsedMessages;
    },
    staleTime: 0,

    enabled: isSignedIn,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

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
          `Failed to fetch chat room messages for ${chatroomId}`
        ),
      });
    },
  });

  useCommunityRoomMessageSubscription(chatroomId);

  return chatMessagesQuery;
};

export default useCommunityMessagesQuery;
