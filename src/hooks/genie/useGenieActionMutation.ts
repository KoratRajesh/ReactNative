import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';

import { Message } from '@types';
import { genieMessageAction } from '@api';
import { useAuth } from '@hooks';

type MutationArgs = {
  suggestion_id: string;
  response_group_id: string;
  request_id: string;
  sent_status: string;
  sent_word_similarity_score?: number;
  sent_message_id?: string;
  match_chatroom_id: string;
  other_user_id: number;
};

type GenieActionApi = typeof genieMessageAction;
type MutationContext = {
  previousData: InfiniteData<Message[]> | undefined;
  messageObj: Message;
  query: readonly unknown[];
};
type ApiReturnType = ReturnType<GenieActionApi>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

export default function useGenieActionMutation({
  onError,

  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const chatMessageMutation = useMutation({
    mutationFn: async ({
      suggestion_id,
      response_group_id,
      request_id,
      sent_status,
      sent_word_similarity_score,
      sent_message_id,
      match_chatroom_id,
      other_user_id,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await genieMessageAction({
        suggestion_id,
        response_group_id,
        request_id,
        sent_status,
        sent_word_similarity_score,
        sent_message_id,
        match_chatroom_id,
        other_user_id,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onSuccess: (data, variables, context: MutationContext | undefined) => {
      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context: MutationContext | undefined) => {
      if (context) {
        const { previousData, query } = context;

        queryClient.setQueryData(query, previousData);
      }

      onError?.(error, variables, context);
    },
    ...options,
  });

  return chatMessageMutation;
}
