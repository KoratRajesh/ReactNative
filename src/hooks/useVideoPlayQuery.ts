import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { getCountryCode } from '@api';

import { useQueryClient } from '@providers';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof getCountryCode>>;
type BaseOptions = Omit<
  UseQueryOptions<
    ApiReturnType['countryCode'],
    unknown,
    ApiReturnType['countryCode'],
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

const useVideoPlayQuery = ({ onError, ...options }: BaseOptions = {}) => {
  const client = useQueryClient();
  const countryCodeQuery = useQuery({
    queryKey: ['playVideo'],
    queryFn: async () => {
      const previousData = client.getQueryData(['playVideo']);

      // TODO: Handle de-duplication.
      if (previousData) {
        return previousData;
      } else {
        return null;
      }
    },
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }
    },
    ...options,
  });

  return countryCodeQuery;
};

export default useVideoPlayQuery;
