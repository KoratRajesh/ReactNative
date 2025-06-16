import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
// updateUgcProfile
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { UgcProfileQueryData } from './useFetchUgcProfile';
import { queryClient } from '@providers';
import { updateUgcProfile } from '@api';
import { useAuth } from '../auth';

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
      queryClient.setQueryData(
        QueryKeyGenerator.UgcProfile(),
        (prev: UgcProfileQueryData) => {
          return {
            ...prev,
            ugcUser: {
              ...prev.ugcUser,
              defaultPublishSections: variables.payload.defaultPublishSections,
            },
          };
        }
      );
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

export default useUgcProfileMutation;
