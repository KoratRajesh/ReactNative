import { Logger, QueryKeyGenerator } from '@utils';
import type {
  NotificationCenterItem,
  NotificationCenterItemRaw,
} from './types';

import Constants from 'expo-constants';
import createSingleReadQuery from './firestoreQuery';
import { transformRawNotification } from './utils';
import { useInfiniteQuery } from '@tanstack/react-query';
import useNotificationCenterSubscription from '../useNotificationCenterSubscription';
import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '@hooks/userDetails';

//const REQUEST_RETRY_COUNT: number =
Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useNotificationCenterQuery = () => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { isSignedIn } = useSignInStatus();

  // TODO: Update stale time and cache time to minimum when storage layer is added.
  const notificationCenterQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.NotificationCenter(),
    queryFn: async ({ pageParam }) => {
      const beforeMessage = pageParam as NotificationCenterItem | undefined;
      const firestoreQuery = createSingleReadQuery({
        beforeMessage,
        userId,
        requestedListSize: MESSAGES_BATCH_SIZE,
      });

      const snapshot = await firestoreQuery.get();
      const parsedItems: NotificationCenterItem[] = [];
      if (snapshot.metadata.fromCache) {
        throw Error('getting from cache');
      }
      /**
       * Messages are iterated in descending order since latest messages come first and
       * old messages come last.
       */
      // let nextMessageTime = beforeMessage ? beforeMessage.createdAt : null;
      for (let index = 0; index < snapshot.docs.length; index++) {
        const doc = snapshot.docs[index];
        const itemRaw = doc.data() as NotificationCenterItemRaw;

        const parsedItem = transformRawNotification({
          item: itemRaw,
        });
        const expireAt = parsedItem?.expireAt ?? -1;
        if (expireAt === -1) {
          parsedItems.push(parsedItem);
        } else if (expireAt > Date.now()) {
          parsedItems.push(parsedItem);
        }
      }

      return parsedItems;
    },
    staleTime: 0,

    enabled: isSignedIn,
    refetchOnWindowFocus: false,
    retry: 3,

    getNextPageParam: (lastBatch: NotificationCenterItem[]) => {
      if (!lastBatch) return;
      if (lastBatch.length > 0) {
        const firstItem = lastBatch[lastBatch.length - 1];

        return firstItem;
      }
    },

    onError: (error) => {
      console.log(error);
      Logger.error({
        error: new Error(`Failed to fetch notification center items`),
      });
    },
  });

  useNotificationCenterSubscription(userId);

  return notificationCenterQuery;
};

export default useNotificationCenterQuery;
