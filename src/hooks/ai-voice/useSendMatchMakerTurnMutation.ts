import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { sendMatchMakerTurn } from '@api';
import {
  MatchMakerChatTurnPayload,
  MatchMakerChatTurnResponse,
} from '@api/v1/ai-voice/types';
import { Logger } from '@utils';
import { useAuth } from '../auth';

type MutationPayload = Omit<MatchMakerChatTurnPayload, 'authToken'>;

type Options = Omit<
  UseMutationOptions<MatchMakerChatTurnResponse, Error, MutationPayload>,
  'mutationFn'
>;

export const useSendMatchMakerTurnMutation = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);

  return useMutation({
    mutationFn: (payload: MutationPayload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return sendMatchMakerTurn({ ...payload, authToken });
    },
    onError: (error) => {
      Logger.error({ error });
    },
    ...options,
  });
};
