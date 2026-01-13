import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import type { Reaction, ReactionRaw } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

import { useQueryClient } from '@providers';
import firestore from '@react-native-firebase/firestore';
import Constants from 'expo-constants';
import { useEffect } from 'react';
import { useSignInStatus } from '../auth';

// import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = Reaction[];

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  chatroomId: string;
  messageId: string;
  isCommunityChat: boolean;
  select?: (data: QueryData) => TData;
}

const useCommunityMessageReactionQuery = <T = QueryData>({
  chatroomId,
  messageId,
  isCommunityChat,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const chatRoomDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.CommunityMessageReactions(
      chatroomId,
      messageId
    ),
    queryFn: async () => {
      if (!isCommunityChat) return [];
      const snapshot = await firestore()
        .collection('communities')
        .doc(chatroomId)
        .collection('chats')
        .doc(messageId)
        .collection('reactions')
        .get();

      const data = (snapshot && snapshot.docs ? snapshot.docs : []).map((d) => {
        const rawReaction = d.data() as ReactionRaw;
        return {
          reactedAt: rawReaction.reacted_at,
          reaction: rawReaction.reaction,
          reactionId: rawReaction.reaction_id,
          sender: rawReaction.sender,
        };
      }) as Reaction[];

      return data;
    },
    enabled: isSignedIn,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error(
          `Failed to fetch chat room details for ${chatroomId} ${messageId}`
        ),
      });
    },

    ...options,
  });
  useEffect(() => {
    const snapshot = firestore()
      .collection('communities')
      .doc(chatroomId)
      .collection('chats')
      .doc(messageId)
      .collection('reactions');

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const reactions = doc && doc.docs ? doc.docs : [];
      const data = reactions.map((d) => {
        const rawReaction = d.data() as ReactionRaw;
        return {
          reactedAt: rawReaction.reacted_at,
          reaction: rawReaction.reaction,
          reactionId: rawReaction.reaction_id,
          sender: rawReaction.sender,
        };
      }) as Reaction[];
      queryClient.setQueryData(
        QueryKeyGenerator.CommunityMessageReactions(chatroomId, messageId),
        () => {
          return [...data];
        }
      );
    });

    return () => {
      unsubscribe();
    };
  }, [chatroomId, messageId, queryClient]);

  return chatRoomDetailsQuery;
};

export default useCommunityMessageReactionQuery;
