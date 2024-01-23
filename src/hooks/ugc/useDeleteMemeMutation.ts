// deleteMemes
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { deleteUgcMemes } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '@hooks';
import { UgcMeme } from '@types';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof deleteUgcMemes;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type InfiniteQueryData = {
  pages: { memes: UgcMeme[] }[];
  pageParams: unknown[];
};
type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useDeleteMemeMutation = ({ onError, onSuccess, ...options }: Options) => {
  const updateMemesData = (memeIds: number[]) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.MyUgcMemesData()
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.MyUgcMemesData(), () => ({
      ...newData,
      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.memes.filter(
            (meme) => !memeIds.includes(meme.ugcMemeId)
          ).length,
          memes: page.memes.filter((meme) => !memeIds.includes(meme.ugcMemeId)),
        };
      }),
    }));
  };
  const queryClient = useQueryClient();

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
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, { ugc_meme_ids }, context) => {
      updateMemesData(ugc_meme_ids);
      if (onSuccess) {
        onSuccess(data, { ugc_meme_ids }, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useDeleteMemeMutation;
