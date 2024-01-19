// updateUgcProfile
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { updateUgcProfile } from '@api';
import { Logger } from '@utils';
import { useAuth } from '../auth';
import useFetchUgcMemes from './useFetchUgcMemes';

type MemeUploadApi = typeof updateUgcProfile;
type ApiParams = Parameters<MemeUploadApi>[0];
type ApiReturnType = ReturnType<MemeUploadApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUgcProfileMutation = ({ onSuccess, onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { refetch: refetchMemes } = useFetchUgcMemes();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      return await updateUgcProfile({
        authToken,
        payload,
      });
    },
    onSuccess: (data, variables, context) => {
      refetchMemes();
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
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useUgcProfileMutation;
