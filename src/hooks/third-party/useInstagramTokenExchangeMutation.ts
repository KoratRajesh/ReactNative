import { exchangeInstagramToken } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';

import { Logger, QueryKeyGenerator } from '@utils';

type ExchangeInstagramTokenAPI = typeof exchangeInstagramToken;
type ApiParams = Parameters<ExchangeInstagramTokenAPI>[0];
type ApiReturnType = ReturnType<ExchangeInstagramTokenAPI>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInstagramTokenExchangeMutation = ({
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const client = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ accessToken }) => {
      return await exchangeInstagramToken({
        authToken,
        accessToken,
      });
    },
    onSuccess: (data) => {
      client.setQueryData(QueryKeyGenerator.InstagramToken(), () => {
        return data.access_token;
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

export default useInstagramTokenExchangeMutation;
