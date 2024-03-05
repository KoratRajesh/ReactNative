import { ReactNode, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated as RNAnimated,
  Pressable,
  View,
} from 'react-native';
import Animated, { Layout } from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useNavigation } from '@react-navigation/native';

import {
  ArchiveIcon,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import {
  useArchiveChatRoomMutation,
  useChatListQuery,
  useRefreshOnScreenFocus,
  useUserDetailsQuery,
} from '@hooks';

import { renderSwipeActionButton } from '../../../../../../../../utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { Message, MessageRaw, UserSentMessage } from '@types';
import type { ChatListScreenNavigationProp } from '../../../../types';
import { Message as DBMessage } from '@db';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { queryClient, useDatabase } from '@providers';
import { createSingleReadQuery } from '@hooks/chatData/useChatMessagesQuery/utils';
import { ERROR, logMessage } from 'react-native-embrace';
import { getIsOnSameDay, QueryKeyGenerator } from '@utils';
import { transformRawMessage } from '@hooks/chatData/utils';
import { InfiniteData } from '@tanstack/react-query';
import { Q } from '@nozbe/watermelondb';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const database = useDatabase();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  // TODO: Handle cases of archived/deleted chatrooms.
  const { data, isError, refetch } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const onceCheck = useRef(true);

  const fetchMessages = async (chatroomId, createdOn) => {
    const firestoreQuery = createSingleReadQuery({
      chatRoomId: chatroomId,
      requestedListSize: 20,
    });

    const snapshot = await firestoreQuery.get();
    const parsedMessages: Message[] = [];
    if (snapshot.metadata.fromCache) {
      logMessage('Firebase Chat hit cache', ERROR, undefined, true);
      // throw Error('getting from cache');
    }

    /**
     * Messages are iterated in descending order since latest messages come first and
     * old messages come last.
     */
    let nextMessageTime = undefined as number | undefined;
    for (let index = 0; index < snapshot.docs.length; index++) {
      const doc = snapshot.docs[index];
      const messageRaw = doc.data() as MessageRaw;

      const currentMessageTime = messageRaw.created_at;
      const isOnSameDay = nextMessageTime
        ? getIsOnSameDay(nextMessageTime, currentMessageTime)
        : false;

      if (
        nextMessageTime &&
        (messageRaw.type === 'humor_match_card' ||
          (index !== 0 && !isOnSameDay))
      ) {
        parsedMessages.push({
          type: 'dateStamp',
          time: nextMessageTime,
        });
      }
      nextMessageTime = currentMessageTime;

      const parsedMessage = transformRawMessage({
        rawMessage: messageRaw,
      });
      if (parsedMessage) {
        parsedMessages.push(parsedMessage);
      }
      if (
        messageRaw.type === 'match_compatibility_card' ||
        messageRaw.type == 'bff_match_card'
      ) {
        parsedMessages.push({
          type: 'dateStamp',
          time: createdOn,
        });
      }
    }
    const failedMessages = (await database
      .get('messages')
      .query(
        Q.and(Q.where('status', 'failed'), Q.where('chatroom_id', chatroomId))
      )
      .fetch()) as DBMessage[];

    for (const failedMessage of failedMessages) {
      const messageJson = JSON.parse(failedMessage.chatMessage) as Message;
      if (messageJson.type === 'dateStamp') continue;
      const insertIndex = parsedMessages.findIndex((message) =>
        message.type === 'dateStamp'
          ? messageJson.createdAt > message.time
          : messageJson.createdAt > message.createdAt
      );
      if (insertIndex === -1) {
        // If the new message has the latest timestamp, append it to the end of the array
        parsedMessages.push(messageJson);
      } else {
        // Insert the new message at the correct position
        parsedMessages.splice(insertIndex, 0, messageJson);
      }
    }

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
    if (onceCheck.current && data) {
      onceCheck.current = false;
      const topChatrooms = data.slice(0, Math.min(20, data.length));
      for (const chatroom of topChatrooms) {
        const createdOn = chatroom.createdOn;
        fetchMessages(chatroom.chatRoomId, createdOn);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const swipeableRef = useRef<Swipeable>(null);

  useRefreshOnScreenFocus(refetch);

  const isDataAvailable = !isError && !!data;
  const isListEmpty = isDataAvailable && data.length === 0;
  const isErrorWithNoData = isError && !data;
  const hasMoreThan10Rooms = data ? data.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      // refetchChatList();
    },
  });

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const renderedList: ReactNode[] = [];

  if (isDataAvailable && userId) {
    const maxChatrooms = Math.min(maxVisibleCount, data.length);

    for (let index = 0; index < maxChatrooms; index++) {
      const chatRoomDetails = data[index];

      const matchUser = chatRoomDetails.userList.find((user) => {
        return user.userId !== userId;
      });

      const selfUser = chatRoomDetails.userList.find((user) => {
        return user.userId === userId;
      });

      let lastMessage: UserSentMessage | null = null;
      if (chatRoomDetails.lastMessageDetails) {
        switch (chatRoomDetails.lastMessageDetails.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply':
            lastMessage = chatRoomDetails.lastMessageDetails;
        }
      }

      const hasDivider = index !== maxChatrooms - 1;
      const isMessageSentBySelf = lastMessage?.senderId === userId;

      const navigateToChatScreen = () => {
        lastReadMutate({
          chatRoomId: chatRoomDetails.chatRoomId,
          isCustomerSupport: false,
        });
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: chatRoomDetails.chatRoomId,
            lastMessage: chatRoomDetails.lastMessageDetails,
          },
        });
      };

      const archiveChatRoom = () => {
        if (swipeableRef.current) {
          swipeableRef.current.close();
        }
        mutate({
          chatRoomId: chatRoomDetails.chatRoomId,
          chatRoomType: 'matchesAndOutreach',
          chatType: 'nonEmpty',
        });
      };

      const renderArchiveButton = (
        _,
        dragAnimatedValue: RNAnimated.AnimatedInterpolation<number | string>
      ) => {
        return renderSwipeActionButton({
          dragAnimatedValue,
          onPress: archiveChatRoom,
          IconComponent: ArchiveIcon,
          label: 'Archive',
        });
      };

      const isDeleted =
        (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
        chatRoomDetails.isClosed;

      if (matchUser) {
        renderedList.push(
          <AnimatedSwipeable
            key={matchUser.userId}
            ref={swipeableRef}
            friction={2}
            layout={Layout}
            overshootFriction={3}
            renderRightActions={renderArchiveButton}
          >
            <Pressable
              style={styles.tileWrapper}
              onPress={navigateToChatScreen}
            >
              <ChatRoomTile
                createdAtTimestamp={chatRoomDetails.createdOn}
                isDeleted={isDeleted}
                isMessageSentBySelf={isMessageSentBySelf}
                lastMessageDetails={lastMessage}
                name={matchUser.firstName}
                otherUserId={matchUser.userId}
                isUnread={
                  (selfUser?.lastReadTime ?? 0) <
                    (lastMessage?.createdAt ?? 0) &&
                  lastMessage?.senderId != selfUser?.userId
                }
                profilePicUrl={
                  isDeleted
                    ? 'https://vormir.schmooze.tech/app-assets/other/contact-icon.webp'
                    : matchUser.profilePicUrl
                }
              />
            </Pressable>
          </AnimatedSwipeable>
        );

        if (hasDivider) {
          renderedList.push(<ChatRoomTileDivider key={`divider-${index}`} />);
        }
      }
    }
  }

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="b2-b">
        Conversations
      </StyledText>
      {/* TODO: Add loading state. */}
      <Show
        when={!isErrorWithNoData}
        fallback={
          <ErrorFallback
            onRetryPress={() => {
              refetch();
              // refetchChatList();
            }}
          />
        }
      >
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show fallback={<ActivityIndicator />} when={isDataAvailable}>
            <>
              <View>{renderedList}</View>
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
      <View>
        <TextButton
          icon={<ForwardIcon size={dimensions[2]} />}
          label="See more"
          size="md"
          onPress={navigateToAllChatsScreen}
        />
      </View>
    </View>
  );
};

export default ConversationsSection;
