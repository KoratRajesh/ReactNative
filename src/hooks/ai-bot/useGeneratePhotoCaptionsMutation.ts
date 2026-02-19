import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { generatePhotoCaptions } from '@api';
import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { useSignInStatus } from '../auth';

type ApiReturnType = Awaited<ReturnType<typeof generatePhotoCaptions>>;
type MutationArgs = { localPhoto?: string; photoUrl?: string };

type Options = Omit<
  UseMutationOptions<ApiReturnType, unknown, MutationArgs>,
  'mutationFn'
>;

const useGeneratePhotoCaptionsMutation = ({
  onSuccess,
  onError,
  ...options
}: Options = {}) => {
  const { isSignedIn } = useSignInStatus();
  const mutation = useMutation({
    mutationFn: async ({ localPhoto, photoUrl }: MutationArgs) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const result = await generatePhotoCaptions({ localPhoto, photoUrl });
      if (!result) {
        throw Error('failed');
      }
      return result;
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      return data;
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

export default useGeneratePhotoCaptionsMutation;
