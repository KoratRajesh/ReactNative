import { useSignInStatus } from '@hooks';
import {
  InfiniteData,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Message, MessageRaw, UserSentMessage } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import { useEffect, useRef, useMemo } from 'react';
import {
  createSingleReadQuery,
  getSessionId,
  getSnapShotQuery,
} from './createSingleReadQuery';
import Constants from 'expo-constants';
import { updateMessageInPages } from '@hooks/chatData/utils';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import { GenieMessageModelRaw } from '@api/v1/chat/send/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount || 3;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize || 20;

export const useGenieChatMessagesQuery = ({
  chatRoomId,
}: {
  chatRoomId: string;
}) => {
  const queryClient = useQueryClient();
  const messagesRef = useRef<Set<string>>(new Set<string>());
  const { isSignedIn } = useSignInStatus();
  const sessionId = useRef<string | null>(null);
  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.GenieChatMessages(chatRoomId),
    queryFn: async ({ pageParam }) => {
      try {
        sessionId.current = await getSessionId(chatRoomId);

        const beforeMessage = pageParam as UserSentMessage | undefined;
        const firestoreQuery = createSingleReadQuery({
          beforeMessage,
          chatRoomId,
          requestedListSize: MESSAGES_BATCH_SIZE,
          sessionId: sessionId.current || '',
        });

        const snapshot = await firestoreQuery.get();
        const parsedMessages: Message[] = [];
        if (snapshot.metadata.fromCache) {
          throw Error('getting from cache');
        }
        for (let index = 0; index < snapshot.docs.length; index++) {
          const doc = snapshot.docs[index];
          const messageRaw = doc.data() as MessageRaw;
          const parsedMessage = transformGenieMessage(
            messageRaw as GenieMessageModelRaw
          );
          if (parsedMessage) {
            parsedMessages.push(parsedMessage);
            messagesRef.current.add(parsedMessage.messageId);
          }
        }
        return parsedMessages ?? [];
      } catch (err) {
        console.log('>>err', err.message);
        return [];
      }
    },
    staleTime: Infinity,

    enabled: isSignedIn && !!chatRoomId,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

    getNextPageParam: (lastBatch: Message[]) => {
      if (!lastBatch) return;
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];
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
    },
  });

  const lastUserMessage = useMemo(() => {
    if (!chatMessagesQuery.data?.pages) return null;

    const allMessages: Message[] = [];
    chatMessagesQuery.data.pages.forEach((page) => {
      allMessages.push(...page);
    });

    const sortedMessages = allMessages.sort((a, b) => {
      const aTime = 'time' in a ? a.time : 'createdAt' in a ? a.createdAt : 0;
      const bTime = 'time' in b ? b.time : 'createdAt' in b ? b.createdAt : 0;
      return bTime - aTime;
    });

    for (const message of sortedMessages) {
      if ('sender' in message && message.sender !== 0) {
        return message;
      }
      if ('senderId' in message && message.senderId !== 0) {
        return message;
      }
    }

    return null;
  }, [chatMessagesQuery.data?.pages]);

  useEffect(() => {
    console.log('>>sessionId', sessionId.current, isSignedIn);
    if (isSignedIn && sessionId.current) {
      const query = getSnapShotQuery(chatRoomId, sessionId.current);
      const unsubscribe = query.onSnapshot(async (snapshot) => {
        console.log('>>listner');
        const queryKey = QueryKeyGenerator.GenieChatMessages(chatRoomId);
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot.docChanges().length > 0) {
          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw = changedSnapshot.doc.data();
            const parsedMessage = transformGenieMessage(
              messageUpdateRaw as GenieMessageModelRaw
            );
            updatedPages = updateMessageInPages(parsedMessage, updatedPages);
          }
        }
        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });
      });

      return () => {
        unsubscribe();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomId, isSignedIn, queryClient, sessionId.current]);

  return {
    ...chatMessagesQuery,
    lastUserMessage,
  };
};
