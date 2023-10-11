import { uploadUserMedia } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { UserProfile } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

type PoseVerification = typeof uploadUserMedia;
type ApiParams = Parameters<PoseVerification>[0];
type ApiReturnType = ReturnType<PoseVerification>;

interface MutationArgs {
  userMedia: ApiParams['userMedia'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUserMediaMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ userMedia }) => {
      return uploadUserMedia({
        authToken: token,
        userMedia,
      });
    },
    onMutate: ({ userMedia }) => {
      console.log(userMedia);
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            userMedia: userMedia,
          };
        }
      );
    },
    onSuccess: ({ data }) => {
      return data;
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

export default useUserMediaMutation;
