// uploadMemes
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { toggleMemePublishSections } from '@api';
import { Logger } from '@utils';
import { useAuth } from '../auth';

type ToggleApi = typeof toggleMemePublishSections;
type ApiParams = Parameters<ToggleApi>[0];
type ApiReturnType = ReturnType<ToggleApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useTogglePublishSectionMutation = ({
  onSuccess,
  onError,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ memeId, publish_sections }) => {
      return await toggleMemePublishSections({
        authToken,
        memeId,
        publish_sections,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 3,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useTogglePublishSectionMutation;
