import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import {
  DateHeader,
  EmptyNotificationContainer,
  NotificationItem,
} from './components';
import { FlatList, View } from 'react-native';
import {
  isWithinLast24Hours,
  isWithinLast30Days,
  isWithinLastWeek,
  isWithinSameTimeFrame,
} from '@utils';
import {
  useAvailableNotificationCentreTopics,
  useJoinCommunityMutation,
  useJoinedCommunitiesQuery,
  useNotificationCenterQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { DBNotificationItem } from '@types';
import { NotificationCenterItem } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { Props } from './types';
import { deleteNotificationFromRealm } from '@db';
import { dimensions } from '@foundation';
import firestore from '@react-native-firebase/firestore';
// import { useRealm } from '@realm/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnalyticsManager, EventEnum } from '@managers';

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
  const realm = null; //useRealm();

  /*useEffect(() => {
    const notificationObject = realm.objects('NotificationItem');
    const filteredObjects = notificationObject
      .filtered(
        'isDeleted == false AND (expireAt == -1 OR expireAt > $0)',
        Date.now()
      )
      .sorted('updatedAt', true);

    const enabledNotifications = filteredObjects.filter((notification) => {
      const parsedNotification = JSON.parse(
        notification.notification
      ) as NotificationCenterItem;
      return enabledTopics.includes(parsedNotification.topic ?? '');
    });

    setNotifications(enabledNotifications as unknown as DBNotificationItem[]);
    filteredObjects.addListener((collection) => {
      const enabledNotifications = collection.filter((notification) => {
        const parsedNotification = JSON.parse(
          notification.notification
        ) as NotificationCenterItem;
        return enabledTopics.includes(parsedNotification.topic ?? '');
      });
      setNotifications(enabledNotifications as unknown as DBNotificationItem[]);
    });
    return () => filteredObjects.removeAllListeners();
  }, [realm, enabledTopics]);*/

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
            deleteNotificationFromRealm({
              realm,
              notificationId: item.notificationId,
            });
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
