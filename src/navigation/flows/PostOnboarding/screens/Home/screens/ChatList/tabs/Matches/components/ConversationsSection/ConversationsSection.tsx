import { SearchIcon, Show, StyledText } from '@components';
import { sortChatRoomList, useAppAssets, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import type {
  ChatRoom,
  MatchActionType,
  Message,
  MessageRaw,
  UserSentMessage,
} from '@types';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import FastImage from '@d11/react-native-fast-image';
import {
  addMessagesToSQLite,
  getNonEmptyConversationsChatroomsFromSQLite,
} from '@db';
import { colors, dimensions } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { createSingleReadQuery } from '@hooks/chatData/useChatMessagesQuery/utils';
import { transformRawMessage } from '@hooks/chatData/utils';
import { queryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import { InfiniteData } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import type { ChatListScreenNavigationProp } from '../../../../types';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';
import styles from './styles';
import type { Props } from './types';

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });
  const db = useSQLiteContext();
  // TODO: Handle cases of archived/deleted chatrooms.

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const updateChatrooms = async (event: DatabaseChangeEvent | null) => {
      try {
        if (event == null || event?.tableName === 'chatrooms') {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          timeoutRef.current = setTimeout(async () => {
            const nonEmptyChatrooms =
              await getNonEmptyConversationsChatroomsFromSQLite(db);
            const sortedChatrooms = sortChatRoomList(
              nonEmptyChatrooms.map((m) =>
                JSON.parse(m.chatroom as string)
              ) as ChatRoom[]
            );
            setChatrooms(sortedChatrooms);
          }, 100);
        }
      } catch (error) {
        console.error(
          'Error updating non-empty conversations chatrooms:',
          error
        );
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
  }, [db]);

  const onceCheck = useRef(true);

  const fetchMessages = async (chatroomId) => {
    const firestoreQuery = createSingleReadQuery({
      chatRoomId: chatroomId,
      requestedListSize: 20,
    });

    const snapshot = await firestoreQuery.get();
    const parsedMessages: Message[] = [];
    if (snapshot.metadata.fromCache) {
      // throw Error('getting from cache');
    }

    /**
     * Messages are iterated in descending order since latest messages come first and
     * old messages come last.
     */

    for (let index = 0; index < snapshot.docs.length; index++) {
      const doc = snapshot.docs[index];
      const messageRaw = doc.data() as MessageRaw;

      const parsedMessage = transformRawMessage({
        rawMessage: messageRaw,
      });
      if (parsedMessage) {
        parsedMessages.push(parsedMessage);
      }
    }
    addMessagesToSQLite(
      db,
      parsedMessages
        .filter((m) => m.type !== 'dateStamp')
        .map((m) => {
          return {
            chatMessage: JSON.stringify(m),
            chatroomId: chatroomId,
            createdAt: m.createdAt,
            messageId: m.messageId,
            status: 'sent',
            type: m.type,
            updatedAt: m.updatedAt,
          };
        })
    );

    queryClient.setQueryData<InfiniteData<Message[]>>(
      QueryKeyGenerator.ChatMessages(chatroomId),
      (data) => {
        if (data) {
          return data;
        } else {
          return {
            pageParams: [],
            pages: [[...parsedMessages]],
          };
        }
      }
    );
  };

  useEffect(() => {
    if (onceCheck.current && chatrooms) {
      onceCheck.current = false;
      const topChatrooms = chatrooms.slice(0, Math.min(20, chatrooms.length));
      for (const chatroom of topChatrooms) {
        fetchMessages(chatroom.chatRoomId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatrooms]);

  const isDataAvailable = !!chatrooms;
  const isListEmpty = isDataAvailable && chatrooms.length === 0;
  const isErrorWithNoData = !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<number | null>(null);
  const maxChatrooms = Math.min(maxVisibleCount, chatrooms.length);
  const renderItem = ({ item, index }) => {
    const chatRoomDetails = item;

    const matchUser = chatRoomDetails.userList.find((user) => {
      return user.userId !== userId;
    });

    const selfUser = chatRoomDetails.userList.find((user) => {
      return user.userId === userId;
    });
    const isCatfish = selfUser?.showSuspiciousActivityPrompt ?? false;

    let lastMessage: UserSentMessage | null = null;
    if (chatRoomDetails.lastMessageDetails) {
      switch (chatRoomDetails.lastMessageDetails.type) {
        case 'media':
        case 'mediaReply':
        case 'text':
        case 'textReply':
        case 'povReply':
        case 'profileSectionReply':
        case 'clickableLink':
          lastMessage = chatRoomDetails.lastMessageDetails;
      }
    }

    const hasDivider = index !== maxChatrooms - 1;
    const isMessageSentBySelf = lastMessage?.senderId === userId;
    const navigateToChatScreen = () => {
      if (matchUser?.userId === 18868) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.ChatsScreen,
          eventName: 'Chatroom opened - Schmooze stories',
          properties: {
            chatroomId: chatRoomDetails.chatRoomId,
            userId: userId,
          },
        });
      }
      if (seenMutationtimeout.current) {
        clearTimeout(seenMutationtimeout.current);
      }
      seenMutationtimeout.current = setTimeout(() => {
        lastReadMutate({
          chatRoomId: chatRoomDetails.chatRoomId,
          isCustomerSupport: false,
        });
      }, 500);
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: chatRoomDetails.chatRoomId,
          lastMessage: chatRoomDetails.lastMessageDetails,
          usermatchType: chatRoomDetails.u1MatchActionType,
        },
      });
    };

    const isDeleted =
      (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
      chatRoomDetails.isClosed;

    const usermatchType: MatchActionType | undefined =
      chatRoomDetails?.u1MatchActionType;

    if (matchUser) {
      return (
        <>
          <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isCatfish={isCatfish}
              isDeleted={isDeleted}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              matchtype={usermatchType}
              name={matchUser.firstName}
              otherUserId={matchUser.userId}
              profilePicUrl={isDeleted ? icon ?? '' : matchUser.profilePicUrl}
              isUnread={
                (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
                lastMessage?.senderId != selfUser?.userId
              }
            />
          </Pressable>
          {hasDivider ? (
            <View style={{ marginLeft: 20, paddingRight: 20 }}>
              <ChatRoomTileDivider key={`divider-${index}`} />
            </View>
          ) : null}
        </>
      );
    }
    return <View />;
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!isListEmpty}>
        <View style={styles.titleWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/chat-list-screen/recent.webp')}
            style={styles.recentIcon}
          />
          <StyledText style={styles.heading}>Recent chats</StyledText>
        </View>
      </Show>
      {/* TODO: Add loading state. */}
      <Show
        fallback={<ErrorFallback onRetryPress={() => {}} />}
        when={!isErrorWithNoData}
      >
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show fallback={<ActivityIndicator />} when={isDataAvailable}>
            <>
              <Show when={!!chatrooms}>
                <FlashList
                  bounces={false}
                  data={chatrooms.slice(0, maxChatrooms)}
                  estimatedItemSize={dimensions[21]}
                  keyExtractor={(item) => item.chatRoomId}
                  renderItem={renderItem}
                  style={{
                    flex: 1,
                  }}
                />
              </Show>

              <Show when={hasMoreThan10Rooms}>
                <SeeMoreButton />
              </Show>
            </>
          </Show>
        </Show>
      </Show>
    </View>
  );
};

const SeeMoreButton = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToAllChatsScreen = () => {
    navigation.navigate('AllChats', {
      type: 'matches',
    });
  };

  return (
    <View style={styles.footerWrapper}>
      <Pressable style={styles.seeAllButton} onPress={navigateToAllChatsScreen}>
        <SearchIcon color={colors.primary.yaleBlue} size={16} />
        <StyledText style={styles.seeAllText}>See all chats</StyledText>
      </Pressable>
    </View>
  );
};

export default ConversationsSection;
