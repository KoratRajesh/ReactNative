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
  useAvailableNotificationCentreTopics,
  useJoinCommunityMutation,
  useJoinedCommunitiesQuery,
  useNotificationCenterQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect } from 'react';

import { NotificationCenterItem } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { Props } from './types';
import firestore from '@react-native-firebase/firestore';
import { getIsOnSameDay } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NotificationCenterScreen = ({ navigation }: Props) => {
  const { data: notificationItems } = useNotificationCenterQuery();
  const { data: joinedCommunities } = useJoinedCommunitiesQuery({});
  const { mutateAsync } = useJoinCommunityMutation({});
  const items = notificationItems
    ? notificationItems.pages.flatMap((page) =>
        page ? Object.values(page.topicNotifications).flat() : []
      )
    : ([] as NotificationCenterItem[]);

  const sortedItems = items.sort((a, b) => b.createdAt - a.createdAt);

  const { data: availableNotificationCentreTopics } =
    useAvailableNotificationCentreTopics();

  console.log(availableNotificationCentreTopics);
  const { data } = useUserDetailsQuery();

  const updateLastReadTime = useCallback(async () => {
    const doc = firestore()
      .collection('notification_centre_v2')
      .doc(`${data?.userId ?? 0}`);
    const query = await doc.get();
    const docData = query.data();
    if (!docData) return;

    doc.set(
      {
        last_read_time: Date.now(),
      },
      { merge: true }
    );
  }, [data?.userId]);

  useEffect(() => {
    updateLastReadTime();
  }, [updateLastReadTime, notificationItems]);

  const renderItem = ({
    item,
    index,
  }: {
    item: NotificationCenterItem;
    index: number;
  }) => {
    const onPressNotification = async () => {
      switch (item.cta?.action) {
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
          if (data?.verificationState === 'NA') {
            navigation.navigate('ProfileVerification', {
              screen: 'VerificationTodos',
            });
          } else {
            navigation.navigate('UserProfile', {
              screen: 'UserProfileEdit',
              params: {
                incognitoStatus: false,
                scrollToSection: 'verify',
              },
            });
          }
          break;
        case 'OPEN_COMMUNITY_CHATROOM':
          {
            const hasJoined =
              !!joinedCommunities?.[
                item.cta?.details?.communityIdentifier ?? ''
              ];
            navigation.navigate('ChatMessages', {
              screen: 'CommunityChat',
              params: {
                chatroomId: item.cta?.details?.chatroomId ?? '',
                chatroomIdentifier:
                  item.cta?.details?.communityIdentifier ?? '',
                openVerificationSheet: !hasJoined, // Now it's always a boolean
                initialMessageId: item.cta?.details?.messageId,
              },
            });
          }
          break;
        case 'JOIN_COMMUNITY':
          {
            const hasJoined =
              !!joinedCommunities?.[
                item.cta?.details?.communityIdentifier ?? ''
              ];
            if (!hasJoined) {
              await mutateAsync({
                communityIdentifier:
                  item.cta?.details?.communityIdentifier ?? '',
              });
            }
            navigation.navigate('ChatMessages', {
              screen: 'CommunityChat',
              params: {
                chatroomId: item.cta?.details?.chatroomId ?? '',
                chatroomIdentifier:
                  item.cta?.details?.communityIdentifier ?? '',
                openVerificationSheet: !hasJoined, // Now it's always a boolean
              },
            });
          }
          break;
        case 'SCROLL_TO_MESSAGE':
          navigation.navigate('ChatMessages', {
            screen: 'CommunityChat',
            params: {
              chatroomId: item.cta?.details?.chatroomId ?? '',
              chatroomIdentifier: item.cta?.details?.communityIdentifier ?? '',
              openVerificationSheet: false, // Now it's always a boolean
              initialMessageId: item.cta?.details?.messageId,
            },
          });
          break;
      }
    };
    const isNewDay =
      index < items.length - 1 &&
      !getIsOnSameDay(item.createdAt, items[index - 1]?.createdAt ?? 0);
    if (isNewDay) {
      return (
        <View
          style={{
            gap: 16,
          }}
        >
          <DateHeader time={item.createdAt} />
          <NotificationItem data={item} onPress={onPressNotification} />
        </View>
      );
    } else {
      return <NotificationItem data={item} onPress={onPressNotification} />;
    }
  };

  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScreenFrame>
      <View style={{ paddingTop: top, paddingBottom: bottom }}>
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
            onPress={() => {
              navigation.goBack();
            }}
          />
          <OutlinedText>Notifications</OutlinedText>
        </View>
      </View>
      {items.length > 0 ? (
        <FlatList data={sortedItems} renderItem={renderItem} />
      ) : (
        <EmptyNotificationContainer />
      )}
    </ScreenFrame>
  );
};

export default NotificationCenterScreen;
