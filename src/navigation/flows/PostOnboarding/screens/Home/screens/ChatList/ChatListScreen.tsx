import { AnalyticsManager, EventEnum } from '@managers';
import { ScreenFrame, Show, StyledText } from '@components';
import { CommunityTab, FriendsTab, MatchesTab, getChatTabs } from './tabs';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import {
  useAvailableCommunitiesQuery,
  useUpdateLastReadTimeMutation,
} from '@hooks';
import { useCSChatRoomIdQuery, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { Header } from './components';
import type { Props } from './types';
import { Pressable, View } from 'react-native';
import { dimensions } from '@foundation';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRealm } from '@realm/react';

const MAX_CHATROOMS_VISIBLE = 10;

const ChatListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const realm = useRealm();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutate } = useUpdateLastReadTimeMutation();
  const { data: chatroomid } = useCSChatRoomIdQuery();
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ userId: data.userId, gender: data.gender }),
    notifyOnChangeProps: ['data'],
  });
  const tab = route.params?.tab ?? 'Matches';
  const { data: communityData } = useAvailableCommunitiesQuery({});
  const TABS = getChatTabs((communityData?.data.length ?? 0) > 0);
  useEffect(() => {
    if (tab) {
      setSelectedTab(tab);
    }
  }, [tab]);

  const [isUnread, setIsUnread] = useState(false);

  const [selectedTab, setSelectedTab] = useState<typeof TABS[number]>(TABS[0]);
  const changeSelectedTab = (tab: typeof TABS[number]) => {
    if (tab === 'Matches' || tab === 'Friends' || tab === 'Community') {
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
    // navigation.navigate('CustomerSupport', {
    //   screen: 'CsAdminMessages',
    //   params: {
    //     messageList: [
    //       {
    //         type: 'text',
    //         content: 'Hello Asif, nice to meet you! Welcome to Schmooze',
    //       },
    //     ],
    //   },
    // });
    navigation.navigate('CustomerSupport', { screen: 'CsFaq' });
  };
  const [hasArchivedChats, setHasArchivedChats] = useState(false);
  useEffect(() => {
    const messageObjects = realm.objects('Chatroom');
    const filtered = messageObjects.filtered(
      'type IN $0 AND isArchived == true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'FRIEND', 'REWARDS']
    );
    const updateHasArchivedChats = (collection) => {
      setHasArchivedChats(collection.length > 0);
    };
    updateHasArchivedChats(filtered);
    filtered.addListener(updateHasArchivedChats);
    return () => {
      filtered.removeAllListeners();
    };
  }, [realm]);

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
  const renderedTab: ReactNode = useMemo(() => {
    switch (selectedTab) {
      case 'Matches':
        return <MatchesTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />;
      case 'Friends':
        return <FriendsTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />;
      case 'Community':
        if (communityData?.data.length && communityData?.data.length > 0) {
          return <CommunityTab />;
        }
        setSelectedTab('Matches');
        // return null;
        break;
      default:
        break;
    }
  }, [selectedTab, communityData?.data.length]);

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <Header
          changeSelectedTab={changeSelectedTab}
          selectedTab={selectedTab}
          showArchived={hasArchivedChats}
          talkToUsButton={
            <Show fallback={<View />} when={selectedTab === 'Matches'}>
              <Pressable
                style={styles.talkToUsWrap}
                onPress={navigateToCSChatRoom}
              >
                <FastImage
                  source={require('@images/chat-list-screen/help-blue.webp')}
                  style={styles.helpIcon}
                />
                <StyledText style={styles.talkToUsText}>Talk to us</StyledText>
                <Show when={isUnread}>
                  <View style={styles.unreadIndicator}>
                    <StyledText style={styles.unreadText} variant="c2-m">
                      1
                    </StyledText>
                  </View>
                </Show>
              </Pressable>
            </Show>
          }
        />
        <View style={styles.cardContentWrapper}>{renderedTab}</View>
      </View>
    </ScreenFrame>
  );
};

export default ChatListScreen;
