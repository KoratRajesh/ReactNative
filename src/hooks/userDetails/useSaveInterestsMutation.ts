import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { saveInterests } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';

type Api = typeof saveInterests;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSaveInterestsMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  if (!authToken) {
    throw Error('not auth');
  }

  const mutation = useMutation({
    mutationFn: async ({ interests }) => {
      return await saveInterests({
        authToken,
        interests,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          if (!prev) return prev;
          const transformedInterests = data.interests.map((interest) => ({
            id: interest.id,
            name: interest.name,
            displayName: interest.display_name ?? interest.name,
            isUserGenerated: interest.is_user_generated,
            categoryId: interest.category_id,
          }));
          return {
            ...prev,
            profileCompletionPercentage:
              data.profileCompletionPercentage ??
              prev.profileCompletionPercentage,
            interests: transformedInterests,
          };
        }
      );

      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error: Error, variables, context) {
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

export default useSaveInterestsMutation;
