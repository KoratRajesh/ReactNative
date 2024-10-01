import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { submitHandleName } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type SubmitHandleName = typeof submitHandleName;
type ApiParams = Parameters<SubmitHandleName>[0];
type ApiReturnType = ReturnType<SubmitHandleName>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useSubmitHandleNameMutation = ({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const submitHandleNameMutation = useMutation({
    mutationFn: async ({ handleName }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await submitHandleName({
        authToken,
        handleName,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onSuccess: (data, variables, context) => {
      if (data.isUpdated) {
        queryClient.setQueryData(
          QueryKeyGenerator.HandleNameAvailability(variables.handleName),
          {
            isValid: false,
            reason: 'This username is already taken',
          }
        );
      }

      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return submitHandleNameMutation;
};

export default useSubmitHandleNameMutation;
