import {
  NotificationCenterItem,
  NotificationCenterItemRaw,
} from '../useNotificationCenterQuery/types';
import {
  deleteNotificationFromPages,
  updateNotificationInPages,
} from './utils';

import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import firestore from '@react-native-firebase/firestore';
import { transformRawNotification } from '../useNotificationCenterQuery/utils';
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

  useEffect(() => {
    if (isSignedIn) {
      const query = firestore()
        .collection('notification_centre_v2')
        .doc(`${userId}`)
        .collection('notifications')
        .where('updated_at', '>', time);

      // Listens to changes in Firestore document and updates query cache.
      const unsubscribe = query.onSnapshot(async (snapshot) => {
        const queryKey = QueryKeyGenerator.NotificationCenter();
        const currentQueryData =
          queryClient.getQueryData<InfiniteData<NotificationCenterItem[]>>(
            queryKey
          );
        if (!currentQueryData) {
          return;
        }

        let updatedPages = currentQueryData.pages;
        if (snapshot)
          for (const changedSnapshot of snapshot.docChanges()) {
            const messageUpdateRaw =
              changedSnapshot.doc.data() as NotificationCenterItemRaw;

            const messageUpdate = transformRawNotification({
              item: messageUpdateRaw,
            });

            if (messageUpdate) {
              if (
                messageUpdate.isDeleted ||
                changedSnapshot.type === 'removed'
              ) {
                const { pages: updatedPagesList } = deleteNotificationFromPages(
                  messageUpdate.notificationId,
                  updatedPages
                );

                updatedPages = updatedPagesList;
              } else if (changedSnapshot.type === 'added') {
                updatedPages = updateNotificationInPages(
                  messageUpdate,
                  updatedPages
                );
              } else {
                updatedPages = updateNotificationInPages(
                  messageUpdate,
                  updatedPages
                );
              }
            }
          }

        queryClient.setQueryData(queryKey, {
          ...currentQueryData,
          pages: updatedPages,
        });
      });

      return () => {
        unsubscribe();
      };
    }
  }, [isSignedIn, queryClient, userId]);
};

export default useNotificationCenterSubscription;
