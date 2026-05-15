import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';
import { updateMatchMakerPreferences } from '@api';
import { UpdateMatchMakerPreferencesPayload } from '@api/v1/ai-voice/types';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '../auth';

type MutationPayload = Omit<UpdateMatchMakerPreferencesPayload, 'authToken'>;

type Options = Omit<
  UseMutationOptions<{ success: boolean }, Error, MutationPayload>,
  'mutationFn'
>;

export const useUpdateMatchMakerPreferencesMutation = (options?: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MutationPayload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return updateMatchMakerPreferences({ ...payload, authToken });
    },
    onMutate: (payload) => {
      queryClient.setQueryData(QueryKeyGenerator.MatchMakerPreferences(), {
        language: payload.language,
      });
    },
    onError: (error) => {
      Logger.error({ error });
    },
    ...options,
  });
};
