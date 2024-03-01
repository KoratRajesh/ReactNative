import { authorizeSpotify } from '@api';
import { useAuth } from '../auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type AuthorizeSpotifyApi = typeof authorizeSpotify;
type ApiParams = Parameters<AuthorizeSpotifyApi>[0];
type ApiReturnType = ReturnType<AuthorizeSpotifyApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAuthorizeSpotifyMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ authCode, codeVerifier, redirectType }) => {
      return authorizeSpotify({
        authToken,
        redirectType,
        authCode,
        codeVerifier,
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

export default useAuthorizeSpotifyMutation;
