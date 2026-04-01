import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { startMatchMakerChat } from '@api';
import {
  MatchMakerChatStartPayload,
  MatchMakerChatStartResponse,
} from '@api/v1/ai-voice/types';
import { Logger } from '@utils';

type Options = Omit<
  UseMutationOptions<
    MatchMakerChatStartResponse,
    Error,
    MatchMakerChatStartPayload
  >,
  'mutationFn'
>;

export const useStartMatchMakerChatMutation = (options?: Options) => {
  return useMutation({
    mutationFn: startMatchMakerChat,
    onError: (error) => {
      Logger.error({ error });
    },
    ...options,
  });
};
