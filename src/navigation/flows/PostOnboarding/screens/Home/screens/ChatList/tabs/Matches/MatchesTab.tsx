import { AnalyticsManager, EventEnum } from '@managers';
import {
  BotIcon,
  BottomModal,
  BottomModalRef,
  Show,
  StyledText,
} from '@components';
import {
  ConversationsSection,
  MatchesEmptyStates,
  NewMatchesSection,
} from './components';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  LOTTIE_URI,
  SHOW_LANGUAGE_SELECTION_KEY,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { borderRadii, colors, constants, dimensions } from '@foundation';
import {
  sortChatRoomList,
  useAppAssets,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatRoom } from '@types';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { emitDeepLink } from '@utils/deepLinkingUtils';
import styles from './styles';
import {
  getMatchesChatroomsFromSQLite,
  getMatchChatroomsFromSQLite,
} from '@db';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';

const MatchesTab = ({
  maxVisibleConversations,
  setShowLinearGradient,
}: Props) => {
  const [showAskAiFloatingButton, setShowAskAiFloatingButton] = useState(false);
  const chatRoomSheetRef = useRef<BottomModalRef>(undefined);
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const [chatRoomBooleans, setChatRoomBooleans] = useState({
    hasMatches: false,
    hasOutreach: false,
  });

  const [refreshing, setRefreshing] = useState(false);

  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const db = useSQLiteContext();
  const calculateHasMatches = useCallback(
    (list) => {
      if (!list) return;
      if (list.length === 0) return;

      const hasOutreach = list.some((chatroom) => chatroom.type === 'OUTREACH');
      const hasMatches = list.some((chatroom) => {
        if (chatroom.type === 'MATCH') {
          const msLeft =
            (chatroom?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(userId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          return true;
        }
        return chatroom.type === 'REWARDS' || chatroom.type === 'EXTERNAL';
      });
      setChatRoomBooleans({
        hasMatches,
        hasOutreach,
      });
    },
    [userId]
  );
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const getMatchChatrooms = async (event: DatabaseChangeEvent | null) => {
      if (event == null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(async () => {
          const matchesChatrooms = await getMatchesChatroomsFromSQLite(db);
          calculateHasMatches(matchesChatrooms);
        }, 100);
      }
    };

    getMatchChatrooms(null);
    const removeListener = addDatabaseChangeListener(getMatchChatrooms);

    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [calculateHasMatches, db]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);
  const openChatRoomsSheet = useCallback(async () => {
    chatRoomSheetRef.current?.present();
    setShowLinearGradient?.(true);
    const value = await AsyncStorage.getItem(SHOW_LANGUAGE_SELECTION_KEY);
    AnalyticsManager.logEvent({
      eventType: EventEnum.CHAT_SCREEN,
      eventName: 'Ask AI CTA click',
      properties: {
        first_time_user: !value ? 'yes' : 'no',
      },
    });
  }, [setShowLinearGradient]);
  const _setShowAskAiFloatingButton = useCallback(
    (value: boolean) => {
      if (value !== showAskAiFloatingButton) {
        setShowAskAiFloatingButton(true);
      }
    },
    [showAskAiFloatingButton]
  );
  return (
    <Show
      when={chatRoomBooleans.hasMatches}
      fallback={
        <MatchesEmptyStates hasOutreach={chatRoomBooleans.hasOutreach} />
      }
    >
      <ScrollView
        contentContainerStyle={styles.wrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <NewMatchesSection />
        <ConversationsSection maxVisibleCount={maxVisibleConversations} />
      </ScrollView>
      {!!showAskAiFloatingButton && (
        <AskAiFloatingButton onPress={openChatRoomsSheet} />
      )}
      <ChatRoomSheet
        ref={chatRoomSheetRef}
        setShowAskAiFloatingButton={_setShowAskAiFloatingButton}
        setShowLinearGradient={setShowLinearGradient}
      />
    </Show>
  );
};

export default MatchesTab;
const filterId = 18868;
const ChatRoomSheet = React.memo(
  ({
    ref,
    setShowAskAiFloatingButton,
    setShowLinearGradient,
  }: {
    setShowLinearGradient: (value: boolean) => void;
    ref: React.RefObject<BottomModalRef>;
    setShowAskAiFloatingButton: (value: boolean) => void;
  }) => {
    const { data: userId = -1 } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });
    const { data: icon } = useAppAssets({
      select: (data) => data.other['new-contact-icon'],
    });
    const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
    const db = useSQLiteContext();
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
      const updateChatrooms = async (event: DatabaseChangeEvent | null) => {
        try {
          if (event == null || event?.tableName === 'chatrooms') {
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
            }
            timeoutRef.current = setTimeout(async () => {
              const matchChatrooms = await getMatchChatroomsFromSQLite(db);
              const filteredChatrooms = sortChatRoomList(
                matchChatrooms
                  .map((m) => JSON.parse(m.chatroom as string))
                  .filter((chatroom) => {
                    const msLeft =
                      (chatroom?.expireAfter ??
                        (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                      Date.now();
                    const isDismissed =
                      chatroom.dismissedUserIds?.includes(userId);
                    const hasMessage = !!chatroom?.lastMessageDetails;
                    if (msLeft < 0 && !hasMessage && isDismissed) return false;
                    return (
                      !chatroom.userIds?.includes(filterId) &&
                      !chatroom?.invisibleToUserIds?.length &&
                      !chatroom?.isDeleted &&
                      !chatroom?.isClosed &&
                      (hasMessage || msLeft > 0)
                    );
                  }) as ChatRoom[]
              );
              setChatrooms(filteredChatrooms);
            }, 100);
          }
        } catch (error) {
          console.error('Error updating match chatrooms:', error);
        }
      };

      updateChatrooms(null);

      const removeListener = addDatabaseChangeListener(updateChatrooms);
      return () => {
        removeListener.remove();
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, [db, userId]);
    useEffect(() => {
      if (chatrooms.length) {
        setShowAskAiFloatingButton(true);
      } else {
        setShowAskAiFloatingButton(false);
      }
    }, [chatrooms, setShowAskAiFloatingButton]);
    const keyExtractor = (item: ChatRoom) => item.chatRoomId.toString();
    const profileImageSource = useMemo(
      () => (profilePicUrl: string) =>
        profilePicUrl?.includes('cloudinary')
          ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
              profilePicUrl
            )}`
          : profilePicUrl,
      []
    );
    const navigateToChatRoom = useCallback(
      async (data) => {
        ref.current?.dismiss();
        emitDeepLink({
          type: 'chat',
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage,
          selectedTab: 1,
        });
        const value = await AsyncStorage.getItem(SHOW_LANGUAGE_SELECTION_KEY);
        AnalyticsManager.logEvent({
          eventType: EventEnum.CHATROOM_SELECTION_BS,
          eventName: 'Select Chatroom',
          properties: {
            first_time_user: !value ? 'yes' : 'no',
          },
        });
      },
      [ref]
    );
    const renderItem = ({ item: chatRoomDetails }) => {
      const chatroom = chatRoomDetails;
      if (!chatroom) {
        return null;
      }
      const isDeleted =
        (chatroom.invisibleToUserIds?.length ?? 0) > 0 || chatroom.isClosed;
      const otherUser = chatroom.userList.find((user) => {
        return user.userId !== userId;
      });
      return (
        <TouchableOpacity
          hitSlop={dimensions[4]}
          style={{
            width: 40,
            margin: dimensions[2],
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigateToChatRoom(chatroom)}
        >
          <FastImage
            source={{
              uri: isDeleted
                ? icon ?? ''
                : profileImageSource(otherUser?.profilePicUrl) ?? '',
            }}
            style={{
              width: dimensions[10],
              height: dimensions[10],
              borderRadius: borderRadii.full,
            }}
          />
          <StyledText
            numberOfLines={1}
            style={{ color: colors.primary.yaleBlue, marginTop: dimensions[2] }}
            variant="c1-m"
          >
            {otherUser?.firstName}
          </StyledText>
        </TouchableOpacity>
      );
    };
    return (
      <BottomModal ref={ref} onDismiss={() => setShowLinearGradient?.(false)}>
        <View style={{ height: 52 }} />
        <AnimatedLottieView
          autoPlay
          cacheComposition
          loop
          source={{ uri: LOTTIE_URI }}
          style={{
            position: 'absolute',
            top: -30,
            width: 60,
            height: 60,
            alignSelf: 'center',
          }}
        />
        <View style={{ padding: dimensions[3], overflow: 'hidden' }}>
          <StyledText style={{ marginBottom: dimensions[3] }} variant="h4">
            Select which match needs AI’s help
          </StyledText>
          <FlatList
            horizontal
            data={chatrooms}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </BottomModal>
    );
  }
);
const AskAiFloatingButton = React.memo(
  ({ onPress }: { onPress: () => void }) => {
    return (
      <TouchableOpacity
        hitSlop={dimensions[4]}
        style={{
          paddingVertical: dimensions[2],
          paddingHorizontal: dimensions[3],
          position: 'absolute',
          bottom: dimensions[4],
          right: dimensions[4],
          backgroundColor: colors.primary.yaleBlue,
          borderRadius: borderRadii.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: dimensions[2],
        }}
        onPress={onPress}
      >
        <BotIcon color={colors.common.white} size={dimensions[4]} />
        <StyledText style={{ color: colors.common.white }} variant="b1-m">
          Ask AI
        </StyledText>
      </TouchableOpacity>
    );
  }
);
