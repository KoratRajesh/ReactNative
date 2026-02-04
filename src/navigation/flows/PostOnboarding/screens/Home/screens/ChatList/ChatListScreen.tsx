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
import { constants, dimensions } from '@foundation';
import firestore from '@react-native-firebase/firestore';
import { useRealm } from '@realm/react';
import { ChatRoom } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from './components';
import styles from './styles';
import type { Props } from './types';
import { BottomSheet, BottomSheetRef } from '@components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { ReferralBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { DBMessage } from '@types';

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
      // if (tab == 'Friends') {
      //   AnalyticsManager.logEvent({
      //     eventType: EventEnum.ChatsScreenFriends,
      //     eventName: 'Add friends button',
      //   });
      // }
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
      }
    });
    return () => {
      unsubscribe();
    };
  }, [chatroomid, userData?.userId]);

  useEffect(() => {
    AnalyticsManager.registerScreen('Chatlist screen');
  }, []);

  const referralSheetRef = useRef<BottomSheetRef>(null);
  useEffect(() => {
    if (!userData?.userId || !userData?.gender || selectedTab === 'Community')
      return;
    const messages = realm.objects<DBMessage>('Message');
    const chatrooms = realm.objects('Chatroom');
    const checkNudge = () => {
      // only once per day
      const lastShown =
        primitiveStorage.getNumber(
          MetaInfoStorageKeys.ReferralNudgeLastShownTs
        ) || 0;
      const now = Date.now();
      if (now - lastShown < constants.MS_IN_DAY) return;

      // max twice in lifetime
      const lifetimeCount =
        primitiveStorage.getNumber(
          MetaInfoStorageKeys.ReferralNudgeLifetimeShowCount
        ) || 0;
      const isMale = userData.gender === 'Male';
      const maxLifetimeCount = isMale ? 2 : 3;
      if (lifetimeCount >= maxLifetimeCount) return;

      // is eligible conditions
      const allMsgs = Array.from(messages);
      const relevantMsgs = allMsgs.filter((m) => m.type !== 'dateStamp');
      const totalMessages = relevantMsgs.length;

      let twoWayChatsCount = 0;
      const chatroomList = Array.from(chatrooms).map((m) =>
        JSON.parse(m.chatroom as string)
      ) as ChatRoom[];

      chatroomList.forEach((room) => {
        const roomMessages = relevantMsgs.filter(
          (m) => m.chatroomId === room.chatRoomId
        );
        const hasUserSent = roomMessages.some((m) => {
          try {
            const parsed = JSON.parse(m.chatMessage);
            return parsed.senderId === userData.userId;
          } catch {
            return false;
          }
        });
        const hasOtherSent = roomMessages.some((m) => {
          try {
            const parsed = JSON.parse(m.chatMessage);
            return (
              parsed.senderId !== userData.userId && (parsed.senderId ?? 0) > 0
            );
          } catch {
            return false;
          }
        });
        if (hasUserSent && hasOtherSent) {
          twoWayChatsCount++;
        }
      });

      const messageThreshold = isMale ? 30 : 60;
      const chatThreshold = isMale ? 1 : 2;

      if (
        twoWayChatsCount >= chatThreshold ||
        totalMessages >= messageThreshold
      ) {
        // trigger nudge
        referralSheetRef.current?.present();
        primitiveStorage.set(MetaInfoStorageKeys.ReferralNudgeLastShownTs, now);
        primitiveStorage.set(
          MetaInfoStorageKeys.ReferralNudgeLifetimeShowCount,
          lifetimeCount + 1
        );

        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.ReferralNudge,
        //   eventName: 'Referral Nudge Shown',
        //   properties: {
        //     gender: userData.gender,
        //     totalMessages,
        //     twoWayChatsCount,
        //     lifetimeCount: lifetimeCount + 1,
        //     source: 'Chats Tab',
        //   },
        // });
      }
    };
    const timeout = setTimeout(checkNudge, 1000);
    return () => clearTimeout(timeout);
  }, [realm, userData?.userId, userData?.gender, selectedTab]);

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
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet isChatNudge source="Chats" />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default ChatListScreen;
