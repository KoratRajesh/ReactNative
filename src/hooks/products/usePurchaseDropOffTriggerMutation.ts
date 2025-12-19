import { Logger } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { getPurchaseDropOffTrigger } from '@api';

type APIResponse = Awaited<ReturnType<typeof getPurchaseDropOffTrigger>>;
export type QueryData = APIResponse;

type ProductName =
  | 'shortcut_profile'
  | 'superlike'
  | 'compliment'
  | 'two_x_memes'
  | 'poke';

interface Options
  extends Omit<
    UseMutationOptions<QueryData, unknown, ProductName>,
    'mutationFn'
  > {}

const usePurchaseDropOffTriggerMutation = (options?: Options) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const mutation = useMutation({
    mutationFn: async (product_name: ProductName) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!isSignedIn) {
        throw new Error('User not signed in!');
      }
      return await getPurchaseDropOffTrigger({
        authToken,
        product_name,
      });
    },
    onError: (error) => {
      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return mutation;
};

export default usePurchaseDropOffTriggerMutation;
export type { QueryData as OfferLimitsData };
