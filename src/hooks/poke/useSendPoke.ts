import {
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import {
  Logger,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { sendPoke } from '@api';
import { useAuth } from '../auth';

type SendPokeApi = typeof sendPoke;
type ApiParams = Parameters<SendPokeApi>[0];
type ApiReturnType = ReturnType<SendPokeApi>;

type MutationArgs = ApiParams;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSendPoke = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const sendPokeMutation = useMutation({
    mutationFn: ({ otherUserId, pokeNote }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return sendPoke({
        otherUserId,
        pokeNote,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error, variables, context) => {
      Logger.error({
        error: new Error(`Failed to send poke to user ${variables.otherUserId}`),
      });
      onError?.(error, variables, context);
    },
    onSuccess: (data, variables, context) => {
      
      onSuccess?.(data, variables, context);
    },
    onMutate: (variables) => {
    
      return onMutate?.(variables);
    },
    ...options,
  });

  return sendPokeMutation;
};

export default useSendPoke;
