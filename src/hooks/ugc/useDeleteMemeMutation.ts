// uploadMemes
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { deleteUgcMemes } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '@hooks';
import { UgcMeme } from '@types';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof deleteUgcMemes;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useDeleteMemeMutation = ({ onError, onSuccess, ...options }: Options) => {
  const queryClient = useQueryClient();

  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ id, abortSignal }) => {
      return await deleteUgcMemes({
        authToken,
        abortSignal,
        id,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, { id }, context) => {
      queryClient.setQueryData<UgcMeme[]>(
        QueryKeyGenerator.MyUgcMemesData(),
        (prev) => {
          return prev
            ? prev.filter((meme) => meme.ugcMemeId !== id)
            : ([] as UgcMeme[]);
        }
      );
      if (onSuccess) {
        onSuccess(data, { id }, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useDeleteMemeMutation;
