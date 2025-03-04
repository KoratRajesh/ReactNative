import { Logger, retryCondition, retryDelayCondition } from '@utils';
// uploadMemes
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { toggleMemePublishSections } from '@api';
import { useAuth } from '../auth';
import useFetchMemesQuery from './useFetchMemesQuery';
import useFetchUgcProfile from './useFetchUgcProfile';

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
  const { refetch: refetchProfileMemes } = useFetchMemesQuery({
    publishSection: 1,
  });
  const { refetch: refetchMemeverseMemes } = useFetchMemesQuery({
    publishSection: 2,
  });
  const { refetch } = useFetchUgcProfile({});
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ memeId, publish_sections, tags }) => {
      return await toggleMemePublishSections({
        authToken,
        memeId,
        publish_sections,
        tags,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      refetchProfileMemes();
      refetchMemeverseMemes();
      refetch();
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

export default useTogglePublishSectionMutation;
