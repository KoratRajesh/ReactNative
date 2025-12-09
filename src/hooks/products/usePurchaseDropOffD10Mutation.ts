import { Logger } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { getPurchaseDropOffD10 } from '@api';

type APIResponse = Awaited<ReturnType<typeof getPurchaseDropOffD10>>;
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

const usePurchaseDropOffD10Mutation = (options?: Options) => {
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
      return await getPurchaseDropOffD10({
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

export default usePurchaseDropOffD10Mutation;
export type { QueryData as OfferLimitsData };
