import { FriendsTab, MatchesTab, getChatTabs } from './tabs';
import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { ScreenFrame, Show, StyledText } from '@components';
import { constants, dimensions } from '@foundation';
import {
  useAvailableCommunitiesQuery,
  useCSChatRoomIdQuery,
  useUpdateLastReadTimeMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';

import { ChatRoom } from '@types';
import FastImage from '@d11/react-native-fast-image';
import { Header } from './components';
import { LinearGradient } from 'expo-linear-gradient';
import PagerView from 'react-native-pager-view';
import type { Props } from './types';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useRealm } from '@realm/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOptionalTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import { withTiming } from 'react-native-reanimated';

const MAX_CHATROOMS_VISIBLE = 10;

const ChatListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const [showGradient, setShowGradient] = useState(false);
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
  const showCommunityTab = (communityData?.data?.length ?? 0) > 0;
  const TABS = getChatTabs(showCommunityTab);

  const pagerRef = useRef<PagerView>(null);

  const [selectedTab, setSelectedTab] = useState<typeof TABS[number]>(TABS[0]);

  useEffect(() => {
    if (tab) {
      const index = TABS.indexOf(tab as typeof TABS[number]);
      if (index >= 0) {
        setSelectedTab(tab as typeof TABS[number]);
        pagerRef.current?.setPage(index);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const changeSelectedTab = (newTab: typeof TABS[number]) => {
    const index = TABS.indexOf(newTab);
    setSelectedTab(newTab);
    pagerRef.current?.setPage(index);
  };

  const onPageSelected = (e: { nativeEvent: { position: number } }) => {
    const index = e.nativeEvent.position;
    const newTab = TABS[index];
    if (newTab) {
      setSelectedTab(newTab);
    }
  };

  const visibilityContext = useOptionalTabBarVisibility();
  useEffect(() => {
    if (visibilityContext) {
      visibilityContext.translateY.value = withTiming(0, { duration: 300 });
    }
  }, [selectedTab, visibilityContext]);

  const [isUnread, setIsUnread] = useState(false);
  const [hasOpenQueries, setHasOpenQueries] = useState(false);

  const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const navigateToCSChatRoom = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Chatroom opened - Schmooze boo',
      properties: { chatroomId: chatroomid },
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.TopNavBar,
      eventName: 'Pressed on tab',
      properties: {
        screen: 'Chats',
        tab: 'Talk to us',
      },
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
      const chatrooms = collection.map((m) =>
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
    };
    updateHasArchivedChats(filtered);
    filtered.addListener((collection) => updateHasArchivedChats(collection));
    return () => {
      filtered.removeAllListeners();
    };
  }, [realm, userData?.userId]);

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

        const queryStatus = chatroom.query_status;
        setHasOpenQueries(queryStatus === 'OPEN' || queryStatus === 'ASSIGNED');
      }
    });
    return () => {
      unsubscribe();
    };
  }, [chatroomid, userData?.userId]);

  useEffect(() => {
    AnalyticsManager.registerScreen('Chatlist screen');
  }, []);
  const pagerChild = useMemo(
    () => [
      <View key="Matches" style={styles.card}>
        <MatchesTab
          maxVisibleConversations={MAX_CHATROOMS_VISIBLE}
          setShowLinearGradient={setShowGradient}
        />
      </View>,
      /*<View key="AI companion" style={styles.card}>
        <AICompanionTab />
      </View>,*/
      <View key="Friends" style={styles.card}>
        <FriendsTab maxVisibleConversations={MAX_CHATROOMS_VISIBLE} />
      </View>,
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        {!!showGradient && (
          <LinearGradient
            end={{ x: 0, y: 1 }}
            locations={[0, 0.1464, 0.3021, 0.65, 1]}
            start={{ x: 0, y: 0 }}
            colors={[
              'rgba(7, 39, 63, 0.2208)',
              'rgba(7, 39, 63, 0.368)',
              'rgba(7, 39, 63, 0.552)',
              'rgba(5, 25, 40, 0.782)',
              'rgba(4, 20, 32, 0.92)',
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
            hasOpenQueries ? (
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
            ) : (
              <View />
            )
          }
        />
        <PagerView
          ref={pagerRef}
          initialPage={0}
          overdrag={false}
          style={styles.cardContentWrapper}
          onPageSelected={onPageSelected}
        >
          {pagerChild}
        </PagerView>
      </View>
    </ScreenFrame>
  );
};

export default ChatListScreen;
