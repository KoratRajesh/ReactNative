import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getInstagramSecret } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import CryptoAES from 'crypto-js/aes';
import CryptoENC from 'crypto-js/enc-utf8';
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BaseOptions = Omit<
  UseQueryOptions<string, unknown, string, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useInstagramSecretQuery = ({ onError, ...options }: BaseOptions) => {
  const authToken = useAuth((auth) => auth.token);

  const { isSignedIn } = useSignInStatus();

  const useIGQuery = useQuery({
    queryKey: QueryKeyGenerator.InstagramSecret(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const encrypedToken = await getInstagramSecret({
        authToken,
      });
      const decryptedToken = CryptoAES.decrypt(encrypedToken, 'ScHM00ze!@#$');
      console.log(decryptedToken.toString(CryptoENC), 'decryped');
      return decryptedToken.toString(CryptoENC);
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    keepPreviousData: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch artist list', { cause: error }),
      });
    },
    ...options,
  });

  return useIGQuery;
};

export default useInstagramSecretQuery;
