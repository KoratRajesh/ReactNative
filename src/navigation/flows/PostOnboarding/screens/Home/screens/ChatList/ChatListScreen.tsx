import { useEffect, useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import firestore from '@react-native-firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FriendsTab, MatchesTab } from './tabs';

import { Header } from './components';
import { Show, BaseButton, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useCSChatRoomIdQuery, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { getAge } from '@utils';

const MAX_CHATROOMS_VISIBLE = 10;

const ChatListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutate } = useUpdateLastReadTimeMutation();
  const { data: chatroomid } = useCSChatRoomIdQuery();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ dob: data.dob, userId: data.userId }),
    notifyOnChangeProps: ['data'],
  });

  const age = getAge(new Date(userData?.dob ?? ''));
  const isUnderage = age ? age < 18 : false;
  const TABS = [isUnderage ? 'BFF' : 'Matches', 'Friends'] as const;
  const tab = route.params?.tab ?? isUnderage ? 'BFF' : 'Matches';

  useEffect(() => {
    if (tab) {
      setSelectedTab(tab);
    }
  }, [tab]);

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

  useEffect(() => {
    const query = firestore()
      .collection('support-chatrooms_v2')
      .doc(chatroomid);

    const unsubscribe = query.onSnapshot((doc) => {
      const chatroom = doc.data();

      if (chatroom) {
        const lastMessageDetails = chatroom.last_message_details;
        const users = chatroom.users;
        const user = users?.find((user) => user.user_id === userData?.userId);
        const lastReadTime = user?.last_read_time ?? 0;

        if (
          !!lastMessageDetails &&
          lastMessageDetails.created_at > lastReadTime &&
          lastMessageDetails.sender_id !== userData?.userId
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
  }, [chatroomid, userData?.userId]);

  useEffect(() => {
    AnalyticsManager.registerScreen('Chatlist screen');
  }, []);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Header changeSelectedTab={changeSelectedTab} selectedTab={selectedTab} />
      <View style={styles.cardContentWrapper}>
        <Show
          when={selectedTab === 'Matches'}
          fallback={
            <FriendsTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
          }
        >
          <MatchesTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
        </Show>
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
                    color: colors.common.white,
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
