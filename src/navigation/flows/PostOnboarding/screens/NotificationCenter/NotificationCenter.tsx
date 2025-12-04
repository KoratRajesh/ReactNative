import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import {
  useAvailableNotificationCentreTopics,
  useJoinCommunityMutation,
  useJoinedCommunitiesQuery,
  useNotificationCenterQuery,
  useUserDetailsQuery,
} from '@hooks';
import {
  isWithinLast24Hours,
  isWithinLast30Days,
  isWithinLastWeek,
  isWithinSameTimeFrame,
} from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import {
  DateHeader,
  EmptyNotificationContainer,
  NotificationItem,
} from './components';

import {
  deleteNotificationFromSQLite,
  getAllNotificationsFromSQLite,
} from '@db';
import { dimensions } from '@foundation';
import { NotificationCenterItem } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { AnalyticsManager, EventEnum } from '@managers';
import firestore from '@react-native-firebase/firestore';
import { DBNotificationItem } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';

const NotificationCenterScreen = ({ navigation }: Props) => {
  const { fetchNextPage, isFetchingNextPage, hasNextPage } =
    useNotificationCenterQuery();
  const { data: joinedCommunities } = useJoinedCommunitiesQuery({});
  const [notification, setNotification] =
    useState<NotificationCenterItem | null>(null);

  const { data: topics } = useAvailableNotificationCentreTopics();
  const enabledTopics = useMemo(() => {
    return Object.entries(topics ?? {})
      .filter(([, topic]) => topic.is_enabled)
      .map(([topic]) => topic);
  }, [topics]);

  const { mutateAsync } = useJoinCommunityMutation({
    onSuccess: () => {
      if (notification) {
        navigation.navigate('ChatMessages', {
          screen: 'CommunityChat',
          params: {
            chatroomId: notification.cta?.details?.chatroomId ?? '',
            chatroomIdentifier:
              notification.cta?.details?.communityIdentifier ?? '',
            openVerificationSheet: true, // Now it's always a boolean
          },
        });
      }
    },
  });

  const [notifications, setNotifications] = useState(
    [] as DBNotificationItem[]
  );
  const db = useSQLiteContext();
  const timeout = useRef<number | null>(null);
  const loadNotifications = useCallback(
    async (event: DatabaseChangeEvent | null) => {
      if (event == null || event.tableName == 'notifications') {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        timeout.current = setTimeout(async () => {
          try {
            const allNotifications = await getAllNotificationsFromSQLite(db);

            const now = Date.now();
            const filteredNotifications = allNotifications
              .filter((notification) => {
                if (
                  notification.expireAt !== -1 &&
                  notification.expireAt <= now
                ) {
                  return false;
                }

                const parsedNotification = JSON.parse(
                  notification.notification
                ) as NotificationCenterItem;
                return enabledTopics.includes(parsedNotification.topic ?? '');
              })
              .sort((a, b) => b.updatedAt - a.updatedAt);

            setNotifications(filteredNotifications);
          } catch (error) {
            console.error('Error loading notifications from SQLite:', error);
          }
        }, 100);
      }
    },
    [db, enabledTopics]
  );

  useEffect(() => {
    loadNotifications(null);

    const subscription = addDatabaseChangeListener(loadNotifications);
    return () => {
      subscription.remove();
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, [loadNotifications]);

  const { data } = useUserDetailsQuery();

  const updateLastReadTime = useCallback(async () => {
    const doc = firestore()
      .collection('notification_centre_v2')
      .doc(`${data?.userId ?? 0}`);

    doc.set(
      {
        last_read_time: Date.now(),
      },
      { merge: true }
    );
  }, [data?.userId]);

  useEffect(() => {
    updateLastReadTime();
  }, [updateLastReadTime, notifications]);

  const renderItem = ({
    item,
    index,
  }: {
    item: DBNotificationItem;
    index: number;
  }) => {
    const renderDateHeader = () => {
      if (isWithinLast24Hours(item.createdAt)) {
        return <DateHeader title="Now" />;
      } else if (isWithinLastWeek(item.createdAt)) {
        return <DateHeader title="Last week" />;
      } else if (isWithinLast30Days(item.createdAt)) {
        return <DateHeader title="Last 30 days" />;
      }
      return null;
    };
    const notification = JSON.parse(
      item.notification
    ) as NotificationCenterItem;
    const onPressNotification = async () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.NotificationCenter,
        eventName: 'Notification clicked',
        properties: {
          action: notification.cta?.action,
          topic: notification.topic,
          notificationId: item.notificationId,
        },
      });
      switch (notification.cta?.action) {
        case 'UPDATE_DATING_INTENTION':
          {
            AnalyticsManager.logEvent({
              eventType: EventEnum.DatingGoals,
              eventName: 'DG notification clicked',
              properties: {
                action: notification.cta?.action,
                ctaTitle:
                  notification.cta?.body?.map((a) => a?.text).join(' ') ?? '',
                topic: notification.topic,
                notificationId: item.notificationId,
              },
            });
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: {
                openDatingIntentions: true,
              },
            });
          }
          break;
        case 'EXPAND_CS_MESSAGE':
          navigation.navigate('ChatMessages', {
            screen: 'CsAdminMessages',
            params: {
              messageList: notification.cta?.details?.messagesList ?? [],
            },
          });
          break;
        case 'EDIT_PROFILE':
          navigation.navigate('UserProfile', {
            screen: 'UserProfileEdit',
            params: {
              incognitoStatus: false,
              openCompletetionModal: false,
            },
          });
          break;
        case 'VERIFY_PROFILE':
          AnalyticsManager.logEvent({
            eventType: EventEnum.VerifyProfileNudge,
            eventName: 'Clicked',
            properties: {
              flow: 'notification_center',
            },
          });
          navigation.navigate('UserProfile', {
            screen: 'UserProfileEdit',
            params: {
              incognitoStatus: false,
              scrollToSection: 'verify',
            },
          });

          break;
        case 'JOIN_COMMUNITY':
          {
            const hasJoined =
              !!joinedCommunities?.[
                notification.cta?.details?.communityIdentifier ?? ''
              ];
            setNotification(notification);
            if (!hasJoined) {
              AnalyticsManager.logEvent({
                eventType: EventEnum.CommunityChat,
                eventName: 'Join Community',
                properties: {
                  communityIdentifier:
                    notification.cta?.details?.communityIdentifier ?? '',
                  flow: 'Notification Centre',
                },
              });
              await mutateAsync({
                communityIdentifier:
                  notification.cta?.details?.communityIdentifier ?? '',
              });
            } else {
              navigation.navigate('ChatMessages', {
                screen: 'CommunityChat',
                params: {
                  chatroomId: notification.cta?.details?.chatroomId ?? '',
                  chatroomIdentifier:
                    notification.cta?.details?.communityIdentifier ?? '',
                  openVerificationSheet: !hasJoined, // Now it's always a boolean
                },
              });
            }
          }
          break;
        case 'SCROLL_TO_MESSAGE': {
          AnalyticsManager.logEvent({
            eventType: EventEnum.CommunityChat,
            eventName: 'Open message',
            properties: {
              communityIdentifier:
                notification.cta?.details?.communityIdentifier ?? '',
            },
          });
          const hasJoined =
            !!joinedCommunities?.[
              notification.cta?.details?.communityIdentifier ?? ''
            ];
          if (hasJoined) {
            navigation.navigate('ChatMessages', {
              screen: 'CommunityChat',
              params: {
                chatroomId: notification.cta?.details?.chatroomId ?? '',
                chatroomIdentifier:
                  notification.cta?.details?.communityIdentifier ?? '',
                openVerificationSheet: false, // Now it's always a boolean
                initialMessageId: notification.cta?.details?.messageId,
              },
            });
          } else {
            deleteNotificationFromSQLite(db, item.notificationId);
          }
          break;
        }
      }
    };

    const showDateHeader =
      index === 0 ||
      (index > 0 &&
        !isWithinSameTimeFrame(
          item.createdAt,
          notifications[index - 1].createdAt
        ));

    return (
      <View style={{ marginBottom: 16, gap: 16 }}>
        {showDateHeader ? renderDateHeader() : null}
        <NotificationItem data={notification} onPress={onPressNotification} />
      </View>
    );
  };
  const isclosetobottom = ({
    layoutmeasurement,
    contentoffset,
    contentsize,
  }) => {
    const paddingtobottom = 180; //distance from the bottom you want it to trigger.
    return (
      layoutmeasurement.height + contentoffset.y >=
      contentsize.height - paddingtobottom
    );
  };
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };

  return (
    <ScreenFrame>
      <View
        style={[
          { paddingBottom: bottom, flex: 1, gap: 16 },
          contentWrapperStyle,
        ]}
      >
        <View
          style={{
            gap: 8,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            onPress={() => {
              navigation.goBack();
            }}
          />
          <OutlinedText>Notifications</OutlinedText>
        </View>

        {notifications.length > 0 ? (
          <View
            style={{
              flex: 1,
            }}
          >
            <FlatList
              data={notifications}
              renderItem={renderItem}
              contentContainerStyle={{
                flexGrow: 1,

                paddingBottom: 0,
                paddingTop: dimensions[3],
              }}
              onScroll={(event) => {
                if (
                  isclosetobottom({
                    contentoffset: event.nativeEvent.contentOffset,
                    contentsize: event.nativeEvent.contentSize,
                    layoutmeasurement: event.nativeEvent.layoutMeasurement,
                  })
                ) {
                  if (!isFetchingNextPage && hasNextPage) {
                    fetchNextPage();
                  }
                }
              }}
            />
          </View>
        ) : (
          <EmptyNotificationContainer />
        )}
      </View>
    </ScreenFrame>
  );
};

export default NotificationCenterScreen;
