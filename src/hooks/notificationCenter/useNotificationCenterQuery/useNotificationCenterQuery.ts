import { Logger, QueryKeyGenerator } from '@utils';
import type {
  NotificationCenterItem,
  NotificationCenterItemRaw,
} from './types';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from '@react-native-firebase/firestore';

import Constants from 'expo-constants';
// import { addNotificationsToRealm } from '@db';
import firestore from '@react-native-firebase/firestore';
import { transformRawNotification } from './utils';
import useAvailableNotificationCentreTopics from '../useAvailableNotificationCentreTopics';
import { useInfiniteQuery } from '@tanstack/react-query';
import useNotificationCenterSubscription from '../useNotificationCenterSubscription';
// import { useRealm } from '@realm/react';
import { useSignInStatus } from '../../auth';
import { useState } from 'react';
import { useUserDetailsQuery } from '@hooks/userDetails';

//const REQUEST_RETRY_COUNT: number =
Constants.expoConfig?.extra?.requestRetryCount;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

const useNotificationCenterQuery = () => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  // const realm = useRealm();

  const { isSignedIn } = useSignInStatus();
  const [exhaustedTopics, setExhaustedTopics] = useState<Set<string>>(
    new Set()
  );
  const { data: availableNotificationCentreTopics } =
    useAvailableNotificationCentreTopics();

  const notificationCenterQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.NotificationCenter(
      JSON.stringify(availableNotificationCentreTopics)
    ),
    queryFn: async ({ pageParam }) => {
      if (!availableNotificationCentreTopics) {
        if (!availableNotificationCentreTopics) {
          return;
        }
      }

      const lastTimestamps = (pageParam as Record<string, number>) || {};
      const topicNotifications: Record<string, NotificationCenterItem[]> = {};

      for (const topic of Object.keys(availableNotificationCentreTopics)) {
        if (
          !availableNotificationCentreTopics[topic].is_enabled ||
          exhaustedTopics.has(topic)
        )
          continue;
        let topicQuery = query(
          collection(
            firestore(),
            'notification_centre_v2',
            `${topic}`,
            'notifications'
          ),
          where(
            'created_at',
            '>',
            availableNotificationCentreTopics[topic].enabled_at ?? 0
          ),
          orderBy('created_at', 'desc'),
          limit(MESSAGES_BATCH_SIZE)
        );

        if (lastTimestamps[topic]) {
          topicQuery = query(
            topicQuery,
            where('created_at', '<=', lastTimestamps[topic])
          );
        }

        const snapshot = await getDocs(topicQuery);

        topicNotifications[topic] = [];
        for (const doc of snapshot.docs) {
          const itemRaw = doc.data() as NotificationCenterItemRaw;
          const parsedItem = transformRawNotification({ item: itemRaw });

          const expireAt = parsedItem?.expireAt ?? -1;
          if (
            (expireAt === -1 || expireAt > Date.now()) &&
            !parsedItem?.hiddenForUserIds?.includes(userId)
          ) {
            topicNotifications[topic].push({ ...parsedItem, topic });
          }
        }
        if (topicNotifications[topic].length < MESSAGES_BATCH_SIZE) {
          setExhaustedTopics((prev) => new Set(prev).add(topic));
        }
      }

      // addNotificationsToRealm({
      //   realm: realm,
      //   notifications: Object.values(topicNotifications)
      //     .flat()
      //     .map((a) => {
      //       return {
      //         createdAt: a.createdAt,
      //         notificationId: a.notificationId,
      //         notification: JSON.stringify(a),
      //         updatedAt: a.updatedAt,
      //         expireAt: a.expireAt ?? -1,
      //         isDeleted: a.isDeleted,
      //       };
      //     }),
      // });

      return { topicNotifications };
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage) return undefined;
      const activeTopics = Object.keys(lastPage.topicNotifications).filter(
        (topic) => !exhaustedTopics.has(topic)
      );
      if (activeTopics.length === 0) return undefined; // All topics exhausted

      const lastTimestamps: Record<string, number> = {};
      Object.entries(lastPage.topicNotifications).forEach(
        ([topic, notifications]) => {
          if (notifications.length > 0 && !exhaustedTopics.has(topic)) {
            lastTimestamps[topic] =
              notifications[notifications.length - 1].createdAt;
          }
        }
      );

      return Object.keys(lastTimestamps).length > 0
        ? lastTimestamps
        : undefined;
    },
    staleTime: Infinity,
    cacheTime: Infinity,

    enabled: isSignedIn && !!availableNotificationCentreTopics,
    refetchOnWindowFocus: false,
    retry: 3,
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
