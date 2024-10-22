import {} from './utils';

import {
  NotificationCenterItem,
  NotificationCenterItemRaw,
} from '../useNotificationCenterQuery/types';
import firestore, {
  collection,
  onSnapshot,
  query,
} from '@react-native-firebase/firestore';

import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import { transformRawNotification } from '../useNotificationCenterQuery/utils';
import useAvailableNotificationCentreTopics from '../useAvailableNotificationCentreTopics';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
import { useSignInStatus } from '../../auth';

/**
 * @description
 * Attaches listener to Firestore changes and updates the query cache on every Firestore
 * update. All components consuming the query will be re-rendered on cache update.
 */
const time = Date.now();
const useNotificationCenterSubscription = (userId: number) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  const { data: availableNotificationCentreTopics = [] } =
    useAvailableNotificationCentreTopics();

  useEffect(() => {
    if (isSignedIn) {
      const unsubscribes = Object.entries(
        availableNotificationCentreTopics
      ).map(([topic, isEnabled]) => {
        if (!isEnabled) return;
        const topicQuery = query(
          collection(
            firestore(),
            'notification_centre_v2',
            `${topic}`,
            'notifications'
          ).where('updated_at', '>', time)
        );

        return onSnapshot(topicQuery, async (snapshot) => {
          const queryKey = QueryKeyGenerator.NotificationCenter();
          const currentQueryData = queryClient.getQueryData<
            InfiniteData<{
              topicNotifications: Record<string, NotificationCenterItem[]>;
            }>
          >(queryKey);
          if (!currentQueryData) {
            return;
          }

          let updatedPages = currentQueryData.pages.map((page) => ({
            topicNotifications: { ...page.topicNotifications },
          }));

          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw =
              changedSnapshot.doc.data() as NotificationCenterItemRaw;
            const messageUpdate = transformRawNotification({
              item: messageUpdateRaw,
            });

            if (messageUpdate) {
              messageUpdate.topic = topic;

              updatedPages = updatedPages.map((page) => {
                const topicNotifications = { ...page.topicNotifications };
                if (!topicNotifications[topic]) {
                  topicNotifications[topic] = [];
                }

                if (
                  messageUpdate.isDeleted ||
                  changedSnapshot.type === 'removed'
                ) {
                  topicNotifications[topic] = topicNotifications[topic].filter(
                    (item) =>
                      item.notificationId !== messageUpdate.notificationId
                  );
                } else if (changedSnapshot.type === 'added') {
                  topicNotifications[topic].push(messageUpdate);
                } else {
                  const index = topicNotifications[topic].findIndex(
                    (item) =>
                      item.notificationId === messageUpdate.notificationId
                  );
                  if (index !== -1) {
                    topicNotifications[topic][index] = messageUpdate;
                  }
                }

                // Sort the notifications for this topic
                topicNotifications[topic].sort(
                  (a, b) => b.createdAt - a.createdAt
                );

                return { topicNotifications };
              });
            }
          }

          queryClient.setQueryData(queryKey, {
            ...currentQueryData,
            pages: updatedPages,
          });
        });
      });

      return () => {
        unsubscribes.forEach((unsubscribe) => unsubscribe && unsubscribe());
      };
    }
  }, [isSignedIn, queryClient, userId, availableNotificationCentreTopics]);
};
export default useNotificationCenterSubscription;
