import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { Logger, QueryKeyGenerator } from '@utils';

import { fetchAppInitData } from '@api';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useAppInitQuery = () => {
  const appDataInitQuery = useQuery({
    queryKey: QueryKeyGenerator.AppInitData(),
    queryFn: async () => {
      const data = await fetchAppInitData();

      return data;
    },
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch university list', { cause: error }),
      });
    },
  });

  return appDataInitQuery;
};

export default useAppInitQuery;
