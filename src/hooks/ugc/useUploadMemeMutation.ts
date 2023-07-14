// uploadMemes
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { uploadMemes } from '@api';
import { Logger } from '@utils';
import { useAuth } from '@hooks';

type MemeUploadApi = typeof uploadMemes;
type ApiParams = Parameters<MemeUploadApi>[0];
type ApiReturnType = ReturnType<MemeUploadApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUploadMemeMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      const user_memes = payload.user_memes.map((meme) => {
        const updatedTagIds = meme.tag_ids.map((tagId) =>
          tagId < 0 ? 0 : tagId
        );
        return { ...meme, tag_ids: updatedTagIds };
      });
      return await uploadMemes({
        authToken,
        payload: { user_memes },
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useUploadMemeMutation;
