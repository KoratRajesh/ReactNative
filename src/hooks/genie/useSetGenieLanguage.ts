import {
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';

import { setGeneiResponseLanguage } from '@api';
import { useAuth } from '@hooks';

type MutationArgs = {
  languages: string[];
};

type SetLanguageApi = typeof setGeneiResponseLanguage;
type ApiReturnType = ReturnType<SetLanguageApi>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

export default function useSetGenieLanguage({
  onError,
  onMutate,
  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);
  const setLanguageMutation = useMutation({
    mutationFn: async ({ languages }: MutationArgs) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await setGeneiResponseLanguage({ languages });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError,
    onMutate,
    onSuccess,
    ...options,
  });

  return setLanguageMutation;
}
