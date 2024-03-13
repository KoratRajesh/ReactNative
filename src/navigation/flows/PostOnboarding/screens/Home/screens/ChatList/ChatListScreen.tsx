import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import firestore from '@react-native-firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FriendsTab, MatchesTab } from './tabs';

import { TabBar } from './components';
import { HeaderProfileButton } from '../../components';
import {
  ArchiveIcon,
  TopNavIconButton,
  Show,
  OutlinedText,
  BaseButton,
  StyledText,
} from '@components';

import styles from './styles';
import { borderRadii, colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useChatListQuery, useUpdateLastReadTimeMutation } from '@hooks';
import { useCSChatRoomIdQuery, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const MAX_CHATROOMS_VISIBLE = 10;
const TABS = ['Matches', 'Friends'] as const;

const ChatListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutate } = useUpdateLastReadTimeMutation();

  const [isArchivedUnread, setIsArchivedUnread] = useState(false);

  const { data: chatroomid } = useCSChatRoomIdQuery();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const tab = route.params?.tab ?? 'Matches';

  useEffect(() => {
    if (tab) {
      setSelectedTab(tab);
    }
  }, [tab]);

  const { data: archivedList } = useChatListQuery({
    chatListType: 'archived',
    chatRoomType: 'both',
  });

  const [isUnread, setIsUnread] = useState(false);

  const [selectedTab, setSelectedTab] = useState<typeof TABS[number]>(TABS[0]);
  const changeSelectedTab = (tab: string) => {
    if (tab === 'Matches' || tab === 'Friends') {
      if (tab == 'Friends') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.ChatsScreenFriends,
          eventName: 'Add friends button',
        });
      }
      setSelectedTab(tab);
    }
  };

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Profile Button',
      properties: {
        screen: 'Chatlist screen',
      },
    });
  };

  const navigateToCSChatRoom = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Chatroom opened - Schmooze boo',
      properties: { chatroomId: chatroomid },
    });
    if (chatroomid) {
      mutate({
        chatRoomId: chatroomid,
        isCustomerSupport: true,
      });
    }
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
  };

  const checkIfArchivedChatroomUnread = useCallback(() => {
    if (!archivedList) return false;
    for (const chatroom of archivedList) {
      if (chatroom) {
        const parsedChatroom = chatroom;
        const lastMessageDetails = parsedChatroom.lastMessageDetails;
        const users = parsedChatroom.userList;
        const user = users.find((user) => user.userId === userId);
        const lastReadTime = user?.lastReadTime ?? 0;

        if (parsedChatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
          continue;

        if (
          (!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== userId) ||
          lastReadTime === 0
        )
          return true;
      }
    }
    return false;
  }, [archivedList, userId]);
  useEffect(() => {
    setIsArchivedUnread(checkIfArchivedChatroomUnread());
  }, [checkIfArchivedChatroomUnread]);

  useEffect(() => {
    const query = firestore()
      .collection('support-chatrooms_v2')
      .doc(chatroomid);

    const unsubscribe = query.onSnapshot((doc) => {
      const chatroom = doc.data();

      if (chatroom) {
        const lastMessageDetails = chatroom.last_message_details;
        const users = chatroom.users;
        const user = users.find((user) => user.user_id === userId);
        const lastReadTime = user?.last_read_time ?? 0;

        if (
          !!lastMessageDetails &&
          lastMessageDetails.created_at > lastReadTime &&
          lastMessageDetails.sender_id !== userId
        ) {
          setIsUnread(true);
        } else {
          setIsUnread(false);
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [chatroomid, userId]);

  const navigateToArchiveScreen = () => {
    navigation.navigate('ArchivedChats');
  };

  useEffect(() => {
    AnalyticsManager.registerScreen('Chatlist screen');
  }, []);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={navigateToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText variant="h2-pro">Chats</OutlinedText>
        </View>
        <TopNavIconButton
          size="md"
          icon={
            <View>
              <ArchiveIcon size={dimensions[5]} />
              <Show when={isArchivedUnread}>
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: colors.cinnabarRed,
                    // borderWidth: 0.8,
                    borderColor: colors.white,
                    height: dimensions[2],
                    width: dimensions[2],
                    borderRadius: borderRadii['full'],
                    top: -dimensions[0],
                    right: -dimensions[0.5],
                  }}
                />
              </Show>
            </View>
          }
          onPress={navigateToArchiveScreen}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.tabSwitcherWrapper}>
          <TabBar
            initialValue={selectedTab}
            options={TABS}
            onChange={changeSelectedTab}
          />
        </View>
        <View style={styles.cardContentWrapper}>
          <Show
            when={selectedTab === 'Matches'}
            fallback={
              <FriendsTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
            }
          >
            <MatchesTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
          </Show>
        </View>
        <Show when={selectedTab === 'Matches'}>
          <View style={styles.csButton}>
            <BaseButton
              label="Talk to us"
              size="sm"
              icon={
                <FastImage
                  source={require('@images/chat-list-screen/help-icon.webp')}
                  style={{
                    height: 16,
                    width: 16,
                  }}
                />
              }
              onPress={navigateToCSChatRoom}
            />
            <Show when={isUnread}>
              <View style={styles.unreadIndicator}>
                <StyledText
                  variant="c2-m"
                  style={{
                    alignSelf: 'center',
                    color: colors.white,
                  }}
                >
                  1
                </StyledText>
              </View>
            </Show>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default ChatListScreen;
