import { ScreenFrame, Show, StyledText } from '@components';
import {
  useAvailableCommunitiesQuery,
  useCSChatRoomIdQuery,
  useUpdateLastReadTimeMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { CommunityTab, FriendsTab, MatchesTab, getChatTabs } from './tabs';

import FastImage from '@d11/react-native-fast-image';
import { getArchivedChatroomsFromSQLite } from '@db';
import { constants, dimensions } from '@foundation';
import firestore from '@react-native-firebase/firestore';
import { ChatRoom } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from './components';
import styles from './styles';
import type { Props } from './types';

const MAX_CHATROOMS_VISIBLE = 10;

const ChatListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const [showGradient, setShowGradient] = useState(false);
  const db = useSQLiteContext();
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
  const seenMutationtimeout = useRef<number | null>(null);
  const navigateToCSChatRoom = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Chatroom opened - Schmooze boo',
      properties: { chatroomId: chatroomid },
    });
    if (chatroomid) {
      if (seenMutationtimeout.current) {
        clearTimeout(seenMutationtimeout.current);
      }
      seenMutationtimeout.current = setTimeout(() => {
        mutate({
          chatRoomId: chatroomid,
          isCustomerSupport: true,
        });
      }, 500);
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
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const updateHasArchivedChats = async (
      event: DatabaseChangeEvent | null
    ) => {
      try {
        if (event == null || event?.tableName === 'chatrooms') {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          timeoutRef.current = setTimeout(async () => {
            const archivedChatrooms = await getArchivedChatroomsFromSQLite(db);
            const chatrooms = archivedChatrooms.map((m) =>
              JSON.parse(m.chatroom as string)
            ) as ChatRoom[];
            const validChats = chatrooms.filter((chatroom) => {
              if (chatroom.type === 'MATCH') {
                const msLeft =
                  (chatroom?.expireAfter ??
                    (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                  Date.now();
                const isDismissed = chatroom.dismissedUserIds?.includes(
                  userData?.userId ?? -1
                );
                const hasLastMessage = !!chatroom?.lastMessageDetails;
                if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
              }
              return true;
            });
            setHasArchivedChats(validChats.length > 0);
          }, 100);
        }
      } catch (error) {
        console.error('Error checking archived chats:', error);
        setHasArchivedChats(false);
      }
    };

    updateHasArchivedChats(null);

    const removeListener = addDatabaseChangeListener(updateHasArchivedChats);
    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, userData?.userId]);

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
        return (
          <MatchesTab
            maxVisibleConversations={MAX_CHATROOMS_VISIBLE}
            setShowLinearGradient={setShowGradient}
          />
        );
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
        {!!showGradient && (
          <LinearGradient
            end={{ x: 0, y: 1 }} // Bottom
            locations={[0, 0.1464, 0.3021, 0.65, 1]}
            start={{ x: 0, y: 0 }} // Top
            colors={[
              'rgba(7, 39, 63, 0.2208)', // 0% - semi-transparent
              'rgba(7, 39, 63, 0.368)', // 14.64%
              'rgba(7, 39, 63, 0.552)', // 30.21%
              'rgba(5, 25, 40, 0.782)', // 65%
              'rgba(4, 20, 32, 0.92)', // 100% - nearly opaque
            ]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 100,
            }}
          />
        )}
        <Header
          changeSelectedTab={changeSelectedTab}
          selectedTab={selectedTab}
          showArchived={hasArchivedChats}
          talkToUsButton={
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
          }
        />
        <View style={styles.cardContentWrapper}>{renderedTab}</View>
      </View>
    </ScreenFrame>
  );
};

export default ChatListScreen;
