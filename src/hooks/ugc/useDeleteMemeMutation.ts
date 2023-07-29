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
      return { success: true };
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, { id }, context) => {
      console.log('success');
      queryClient.setQueryData<{
        pages: { memes: UgcMeme[] }[];
        pageParams: unknown[];
      }>(QueryKeyGenerator.MyUgcMemesData(), (oldData) => {
        if (!oldData) {
          return oldData;
        }
        const newData = oldData.pages
          .flatMap((page) => page.memes)
          .filter((meme) => meme.ugcMemeId !== id);
        return {
          pages: [{ memes: newData }],
          pageParams: oldData.pageParams,
        };
      });
      console.log('success2');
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
