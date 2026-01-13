import { AIBotV2Message, AIBotV2MessageRaw } from '@api/v1/ai-bot/types';
import { useSignInStatus } from '@hooks';
import firestore from '@react-native-firebase/firestore';
import {
  InfiniteData,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
import { useEffect, useRef } from 'react';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount || 3;
const MESSAGES_BATCH_SIZE = 20;

const toCamelCase = <T>(obj: unknown): T => {
  if (Array.isArray(obj)) {
    return obj.map((v) => toCamelCase(v)) as T;
  } else if (obj !== null && typeof obj === 'object') {
    return Object.entries(obj).reduce((result, [key, value]) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) =>
        letter.toUpperCase()
      );
      result[camelKey] = toCamelCase(value);
      return result;
    }, {} as Record<string, unknown>) as T;
  }
  return obj as T;
};

export const usePaginatedAIBotQuery = ({
  chatroomId,
  conversationId,
}: {
  chatroomId?: string;
  conversationId?: string;
}) => {
  const queryClient = useQueryClient();
  const messagesRef = useRef<Set<string>>(new Set<string>());
  const { isSignedIn } = useSignInStatus();
  const chatMessagesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.AIBotV2ChatMessages(chatroomId || ''),
    queryFn: async ({ pageParam }) => {
      try {
        if (!chatroomId) {
          return [];
        }

        const beforeMessage = pageParam as AIBotV2Message | undefined;
        let query = firestore()
          .collection('ai-companion_chatrooms')
          .doc(chatroomId)
          .collection('chats')
          .where('conversation_id', '==', conversationId)
          .orderBy('created_at', 'desc')
          .limit(MESSAGES_BATCH_SIZE);

        if (beforeMessage) {
          query = query.startAfter(beforeMessage.createdAt);
        }

        const snapshot = await query.get();
        const parsedMessages: AIBotV2Message[] = [];

        if (snapshot.metadata.fromCache) {
          throw Error('getting from cache');
        }

        if (snapshot && snapshot.docs) {
          for (let index = 0; index < snapshot.docs.length; index++) {
            const doc = snapshot.docs[index];
            const messageRaw = doc.data() as AIBotV2MessageRaw;

            const parsedMessage = toCamelCase(messageRaw) as AIBotV2Message;

            if (parsedMessage) {
              parsedMessages.push(parsedMessage);
              messagesRef.current.add(parsedMessage.messageId);
            }
          }
        }
        return parsedMessages ?? [];
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error';
        console.log('>>err', errorMessage);
        return [];
      }
    },
    // staleTime: Infinity,
    enabled: isSignedIn && !!chatroomId && !!conversationId,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

    getNextPageParam: (lastBatch: AIBotV2Message[]) => {
      if (!lastBatch) return;
      if (lastBatch.length > 0) {
        const firstMessage = lastBatch[lastBatch.length - 1];
        return firstMessage;
      }
    },

    onError: (error) => {
      Logger.error({
        error: new Error(
          `Failed to fetch AI Bot V2 chat room messages for ${chatroomId} ${error}`
        ),
      });
    },
  });

  useEffect(() => {
    if (!isSignedIn || !chatroomId || !conversationId) {
      return;
    }

    const query = firestore()
      .collection('ai-companion_chatrooms')
      .doc(chatroomId)
      .collection('chats')
      .where('conversation_id', '==', conversationId)
      .orderBy('created_at', 'desc')
      .limit(MESSAGES_BATCH_SIZE);

    const unsubscribe = query.onSnapshot((snapshot) => {
      const queryKey = QueryKeyGenerator.AIBotV2ChatMessages(chatroomId);
      const currentQueryData =
        queryClient.getQueryData<InfiniteData<AIBotV2Message[]>>(queryKey);

      if (!currentQueryData) {
        return;
      }

      let updatedPages = [...currentQueryData.pages];

      if (snapshot.docChanges().length > 0) {
        for (const changedSnapshot of snapshot.docChanges()) {
          const messageUpdateRaw = changedSnapshot.doc.data();
          const parsedMessage = toCamelCase(messageUpdateRaw) as AIBotV2Message;

          const messageExistsInPages = updatedPages.some((page) =>
            page.some((msg) => msg.messageId === parsedMessage.messageId)
          );

          if (changedSnapshot.type === 'added') {
            if (messageExistsInPages) {
              updatedPages = updatedPages.map((page) =>
                page.map((msg) =>
                  msg.messageId === parsedMessage.messageId
                    ? parsedMessage
                    : msg
                )
              );
            } else {
              updatedPages[0] = [parsedMessage, ...(updatedPages[0] || [])];
              messagesRef.current.add(parsedMessage.messageId);
            }
          } else if (changedSnapshot.type === 'modified') {
            updatedPages = updatedPages.map((page) =>
              page.map((msg) =>
                msg.messageId === parsedMessage.messageId ? parsedMessage : msg
              )
            );
          } else if (changedSnapshot.type === 'removed') {
            updatedPages = updatedPages.map((page) =>
              page.filter((msg) => msg.messageId !== parsedMessage.messageId)
            );
            messagesRef.current.delete(parsedMessage.messageId);
          }
        }

        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [chatroomId, conversationId, isSignedIn, queryClient]);

  return chatMessagesQuery;
};

export default usePaginatedAIBotQuery;
