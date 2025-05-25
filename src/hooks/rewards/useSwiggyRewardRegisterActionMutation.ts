import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { registerSwiggyRewardAction } from '@api';
import { useAuth } from '@hooks/auth';

type RegisterSwiggyRewardActionAPI = typeof registerSwiggyRewardAction;
type ApiParams = Parameters<RegisterSwiggyRewardActionAPI>[0];
type ApiReturnType = ReturnType<RegisterSwiggyRewardActionAPI>;

interface MutationArgs {
  action: ApiParams['action'];
  interventionType: ApiParams['interventionType'];
  interventionSubtype: ApiParams['interventionSubtype'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSwiggyRewardRegisterActionMutation = ({
  onError,
  ...options
}: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    return;
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const mutation = useMutation({
    mutationFn: async ({ action, interventionType, interventionSubtype }) => {
      return await registerSwiggyRewardAction({
        action,
        interventionType,
        interventionSubtype,
      });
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

export default useSwiggyRewardRegisterActionMutation;
