import type { Message, MessageRaw, UserSentMessage } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

import { transformRawMessage } from '@hooks/chatData/utils';
import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import useCommunityRoomMessageSubscription from './useCommunityRoomMessageSubscription';
import { createSingleReadQueryForCommunity } from './utils';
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

      if (snapshot && snapshot.docs) {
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
      }

      return parsedMessages;
    },
    staleTime: 0,

    enabled: isSignedIn,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

    getNextPageParam: (lastBatch: Message[]) => {
      if (!lastBatch || lastBatch.length === 0) return undefined;
      if (lastBatch.length < MESSAGES_BATCH_SIZE) return undefined;
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];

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
