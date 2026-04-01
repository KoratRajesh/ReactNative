import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { endMatchMakerChat } from '@api';
import { MatchMakerChatEndPayload } from '@api/v1/ai-voice/types';
import { Logger } from '@utils';
import { useAuth } from '../auth';

type MutationPayload = Omit<MatchMakerChatEndPayload, 'authToken'>;

type Options = Omit<
  UseMutationOptions<{ success: boolean }, Error, MutationPayload>,
  'mutationFn'
>;

export const useEndMatchMakerChatMutation = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);

  return useMutation({
    mutationFn: (payload: MutationPayload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return endMatchMakerChat({ ...payload, authToken });
    },
    onError: (error) => {
      Logger.error({ error });
    },
    ...options,
  });
};
