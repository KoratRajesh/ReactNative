import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useQueryClient } from '@providers';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { getIsOnSameDay, QueryKeyGenerator } from '@utils';

const useRefetchMatchOnNewDay = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const appStateSubscription = AppState.addEventListener(
      'change',
      (status) => {
        if (status === 'active') {
          const lastFetchTime =
            primitiveStorage.getNumber(
              MetaInfoStorageKeys.MatchFetchTimeStamp
            ) ?? 0;
          const currTime = Date.now();

          // Invalidate and refetch if recent matches were fetched on a different day.
          if (!getIsOnSameDay(lastFetchTime, currTime)) {
            queryClient.invalidateQueries({
              exact: true,
              queryKey: QueryKeyGenerator.MatchUsers(),
            });
          }
        }
      }
    );

    return appStateSubscription.remove;
  }, [queryClient]);
};

export default useRefetchMatchOnNewDay;
