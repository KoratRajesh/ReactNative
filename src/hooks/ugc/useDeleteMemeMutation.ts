import { Logger, retryCondition, retryDelayCondition } from '@utils';
// deleteMemes
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { deleteUgcMemes } from '@api';
import { useAuth } from '../auth';
import useDeleteMemes from '@navigation/flows/PostOnboarding/screens/UGC/utils/useDeleteMemes';

type MemeDeleteApi = typeof deleteUgcMemes;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
> & {
  publishSection: number;
};

const useDeleteMemeMutation = ({
  onError,
  onSuccess,
  onMutate,
  publishSection,
  ...options
}: Options) => {
  const { deleteMultipleMemes } = useDeleteMemes({ publishSection });

  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ ugc_meme_ids }) => {
      return await deleteUgcMemes({
        authToken,
        ugc_meme_ids,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, { ugc_meme_ids }, context) => {
      deleteMultipleMemes(ugc_meme_ids);
      if (onSuccess) {
        onSuccess(data, { ugc_meme_ids }, context);
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useDeleteMemeMutation;
