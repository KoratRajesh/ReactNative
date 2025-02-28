import { Logger, retryCondition, retryDelayCondition } from '@utils';
// uploadMemes
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { uploadMemes } from '@api';
import { useAuth } from '../auth';
import useFetchMemesQuery from './useFetchMemesQuery';
import useFetchUgcProfile from './useFetchUgcProfile';

type MemeUploadApi = typeof uploadMemes;
type ApiParams = Parameters<MemeUploadApi>[0];
type ApiReturnType = ReturnType<MemeUploadApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUploadMemeMutation = ({ onSuccess, onError, ...options }: Options) => {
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
    mutationFn: async ({ payload }) => {
      return await uploadMemes({
        authToken,
        payload,
      });
    },
    onSuccess: (data, variables, context) => {
      console.log('===> onSuccess ==> ' + JSON.stringify(data));
      refetchProfileMemes();
      refetchMemeverseMemes();
      refetch();
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error, variables, context) {
      console.log('===> onError ==> ' + JSON.stringify(error));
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

export default useUploadMemeMutation;
