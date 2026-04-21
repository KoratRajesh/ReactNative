import {} from './utils';

import {
  NotificationCenterItem,
  NotificationCenterItemRaw,
} from '../useNotificationCenterQuery/types';
import {
  addOrUpdateNotificationToRealm,
  deleteNotificationFromRealm,
} from '@db';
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
// import { useRealm } from '@realm/react';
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
  const { data: availableNotificationCentreTopics } =
    useAvailableNotificationCentreTopics();
  // const realm = useRealm();
  useEffect(() => {
    if (isSignedIn) {
      if (!availableNotificationCentreTopics) return;
      const unsubscribes = Object.entries(
        availableNotificationCentreTopics
      ).map(([topic, data]) => {
        if (!data.is_enabled) return;
        const topicQuery = query(
          collection(
            firestore(),
            'notification_centre_v2',
            `${topic}`,
            'notifications'
          )
            .where('updated_at', '>', time)
            .where('updated_at', '>', data.enabled_at)
        );

        return onSnapshot(topicQuery, async (snapshot) => {
          const queryKey = QueryKeyGenerator.NotificationCenter(
            JSON.stringify(availableNotificationCentreTopics)
          );
          const currentQueryData = queryClient.getQueryData<
            InfiniteData<{
              topicNotifications: Record<string, NotificationCenterItem[]>;
            }>
          >(queryKey);
          if (!currentQueryData) {
            return;
          }

          if (!currentQueryData.pages && !currentQueryData.pageParams) return;

          let updatedPages = [...currentQueryData.pages];

          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw =
              changedSnapshot.doc.data() as NotificationCenterItemRaw;
            const messageUpdate = transformRawNotification({
              item: messageUpdateRaw,
            });

            if (messageUpdate) {
              messageUpdate.topic = topic;

              if (
                messageUpdate.isDeleted ||
                changedSnapshot.type === 'removed'
              ) {
                // deleteNotificationFromRealm({
                //   realm: realm,
                //   notificationId: messageUpdate.notificationId,
                // });
                // Remove the notification from all pages
                updatedPages = updatedPages.map((page) => ({
                  topicNotifications: {
                    ...page.topicNotifications,
                    [topic]: (page.topicNotifications[topic] || []).filter(
                      (item) =>
                        item.notificationId !== messageUpdate.notificationId
                    ),
                  },
                }));
              } else {
                let existingPage = -1;
                let existingIndex = -1;

                updatedPages.forEach((page, pageIndex) => {
                  const index = page.topicNotifications[topic]?.findIndex(
                    (item) =>
                      item.notificationId === messageUpdate.notificationId
                  );
                  if (index !== -1) {
                    existingPage = pageIndex;
                    existingIndex = index;
                  }
                });

                if (existingPage !== -1 && existingIndex !== -1) {
                  if (!messageUpdate.hiddenForUserIds?.includes(userId)) {
                    // addOrUpdateNotificationToRealm({
                    //   realm: realm,
                    //   notification: {
                    //     createdAt: messageUpdate.createdAt,
                    //     notificationId: messageUpdate.notificationId,
                    //     notification: JSON.stringify(messageUpdate),
                    //     updatedAt: messageUpdate.updatedAt,
                    //     expireAt: messageUpdate.expireAt ?? -1,
                    //     isDeleted: messageUpdate.isDeleted,
                    //   },
                    // });
                  }
                  // Update existing notification
                  updatedPages = updatedPages.map((page, pageIndex) => {
                    if (pageIndex === existingPage) {
                      const topicNotifications =
                        page.topicNotifications &&
                        page.topicNotifications[topic]
                          ? [...page.topicNotifications[topic]]
                          : [];

                      if (
                        existingIndex >= 0 &&
                        existingIndex < topicNotifications.length
                      ) {
                        topicNotifications[existingIndex] = messageUpdate;
                      } else {
                        topicNotifications.push(messageUpdate);
                      }

                      return {
                        topicNotifications: {
                          ...page.topicNotifications,
                          [topic]: topicNotifications,
                        },
                      };
                    }
                    return page;
                  });
                } else if (changedSnapshot.type === 'added') {
                  if (!messageUpdate.hiddenForUserIds?.includes(userId)) {
                    // addOrUpdateNotificationToRealm({
                    //   realm: realm,
                    //   notification: {
                    //     createdAt: messageUpdate.createdAt,
                    //     notificationId: messageUpdate.notificationId,
                    //     notification: JSON.stringify(messageUpdate),
                    //     updatedAt: messageUpdate.updatedAt,
                    //     expireAt: messageUpdate.expireAt ?? -1,
                    //     isDeleted: messageUpdate.isDeleted,
                    //   },
                    // });
                    // If the notification doesn't exist and it's a new one, add it to the appropriate page
                    let inserted = false;
                    updatedPages = updatedPages.map((page) => {
                      if (inserted) return page;

                      const topicNotifications = [
                        ...(page.topicNotifications[topic] || []),
                      ];
                      const insertIndex = topicNotifications.findIndex(
                        (item) => item.createdAt <= messageUpdate.createdAt
                      );

                      if (
                        insertIndex !== -1 ||
                        page === updatedPages[updatedPages.length - 1]
                      ) {
                        topicNotifications.splice(
                          insertIndex === -1
                            ? topicNotifications.length
                            : insertIndex,
                          0,
                          messageUpdate
                        );
                        inserted = true;
                      }

                      return {
                        topicNotifications: {
                          ...page.topicNotifications,
                          [topic]: topicNotifications,
                        },
                      };
                    });

                    // If it wasn't inserted (i.e., it's the most recent), add it to the first page
                    if (!inserted) {
                      updatedPages[0] = {
                        topicNotifications: {
                          ...updatedPages[0].topicNotifications,
                          [topic]: [
                            messageUpdate,
                            ...(updatedPages[0].topicNotifications[topic] ||
                              []),
                          ],
                        },
                      };
                    }
                  }
                }
              }
            }
          }

          if (!currentQueryData) return;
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
  }, [
    isSignedIn,
    queryClient,
    userId,
    availableNotificationCentreTopics,
    // realm,
  ]);
};
export default useNotificationCenterSubscription;
