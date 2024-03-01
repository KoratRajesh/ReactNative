import { instagramOauthLogin } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { UserProfile } from '@types';

import { Logger, QueryKeyGenerator } from '@utils';

type InstagramOauthAPI = typeof instagramOauthLogin;
type ApiParams = Parameters<InstagramOauthAPI>[0];
type ApiReturnType = ReturnType<InstagramOauthAPI>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInstagramAuthMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const client = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ authCode }) => {
      return await instagramOauthLogin({
        authToken,
        authCode,
      });
    },
    onSuccess: (data) => {
      client.setQueryData(QueryKeyGenerator.InstagramToken(), () => {
        return data;
      });
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          isInstagramLinked: true,
        };
      });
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

export default useInstagramAuthMutation;
