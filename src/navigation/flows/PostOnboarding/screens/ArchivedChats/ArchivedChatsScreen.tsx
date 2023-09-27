import { Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { FlashList } from '@shopify/flash-list';

import {
  BackWithShaftIcon,
  BaseButton,
  RestoreIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ChatRoomTile, ChatRoomTileDivider } from '../../components';

import {
  useArchiveChatRoomMutation,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';

import { renderSwipeActionButton } from '../../utils';

import styles from './styles';
import { colors, dimensions, gridSystem } from '@foundation';

import type {
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
} from './types';
import type {
  ChatRoom,
  DateStampMessage,
  Message,
  UserSentMessage,
} from '@types';
import { useEffect, useRef, useState } from 'react';
import { useDatabase } from '@providers';
import { Chatroom } from '@db';
import { Q } from '@nozbe/watermelondb';
import { AnalyticsManager, EventEnum } from '@managers';

const ArchivedChatsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { data } = useChatListQuery({
    chatListType: 'archived',
    chatRoomType: 'both',
  });

  const navigateToPrevScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsArchivedScreen,
      eventName: 'Navigate to Chats',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const database = useDatabase();
  const [chatList, setChatList] = useState<Chatroom[]>([]);

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('is_archived', true),
          Q.where('is_deleted', Q.notEq(true))
        )
      )
      .then((chatrooms) => {
        setChatList(chatrooms as Chatroom[]);
      });
  }, [database, data]);

  const navigateToChatScreen = (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  }) => {
    navigation.navigate('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: data.chatRoomId,
        lastMessage: data.lastMessage,
      },
    });
  };

  return (
    <ScreenFrame screenName="Archived chats screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            onPress={navigateToPrevScreen}
          />
          <View style={styles.headingWrapper}>
            <StyledText variant="h2">Archive</StyledText>
          </View>
        </View>

        <Show
          fallback={<EmptyChatsCard onButtonPress={navigateToPrevScreen} />}
          when={chatList.length > 0}
        >
          <NonEmptyChatsCard
            list={chatList}
            onTilePress={navigateToChatScreen}
            onRestoreSuccess={() => {
              database
                .get('chatrooms')
                .query(Q.and(Q.where('is_archived', true)))
                .then((chatrooms) => {
                  setChatList(chatrooms as Chatroom[]);
                });
            }}
          />
        </Show>
      </View>
    </ScreenFrame>
  );
};

const EmptyChatsCard = ({ onButtonPress }: EmptyChatsCardProps) => {
  return (
    <View style={[styles.card, styles.emptyCard]}>
      <FastImage
        source={require('@images/archived-chats-screen/no-chats-cover.webp')}
        style={styles.emptyCardImage}
      />
      <StyledText style={styles.emptyCardText} variant="b1-m">
        No chats archived
      </StyledText>
      <View
        style={{
          width: '100%',
          paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
        }}
      >
        <BaseButton label="Go to chats" onPress={onButtonPress} />
      </View>
    </View>
  );
};

const NonEmptyChatsCard = ({
  list,
  onTilePress,
  onRestoreSuccess,
}: NonEmptyChatsCardProps) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      onRestoreSuccess();
    },
  });
  const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);
  const swipeableRef = useRef<Swipeable>(null);

  return (
    <View style={[styles.card, styles.nonEmptyCard]}>
      <StyledText variant="h4">Swipe to restore chats</StyledText>
      <FlashList
        ItemSeparatorComponent={ChatRoomTileDivider}
        data={list}
        estimatedItemSize={dimensions[21]}
        renderItem={({ item: chatRoomDetails }) => {
          const chatroom = JSON.parse(chatRoomDetails.chatroom) as ChatRoom;
          const otherUser = chatroom.userList.find((user) => {
            return user.userId !== userId;
          });

          const selfUser = chatroom.userList.find((user) => {
            return user.userId === userId;
          });

          let lastMessage: UserSentMessage | null = null;
          if (chatroom.lastMessageDetails) {
            switch (chatroom.lastMessageDetails.type) {
              case 'media':
              case 'mediaReply':
              case 'text':
              case 'textReply':
                lastMessage = chatroom.lastMessageDetails;
            }
          }
          const isMessageSentBySelf = lastMessage?.senderId === userId;
          const pressHandler = () => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.ChatsArchivedScreen,
              eventName: 'Open Chat',
              properties: { chatRoomId: chatRoomDetails.chatroomId },
            });
            onTilePress({
              chatRoomId: chatRoomDetails.chatroomId,
              lastMessage: chatRoomDetails.lastMessageDetails,
            });
          };

          const unarchiveChatRoom = () => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.ChatsArchivedScreen,
              eventName: 'Restore Chat',
              properties: { chatRoomId: chatRoomDetails.chatroomId },
            });
            if (swipeableRef.current) swipeableRef.current.close();
            mutate({
              chatRoomId: chatRoomDetails.chatroomId,
              chatRoomType: 'archived',
              chatType: 'both',
            });
          };

          const renderUnarchiveButton = (
            _,
            dragAnimatedValue: Animated.AnimatedInterpolation<number | string>
          ) => {
            return renderSwipeActionButton({
              dragAnimatedValue,
              color: colors.aquamarineGreen,
              label: 'Restore',
              IconComponent: RestoreIcon,
              onPress: unarchiveChatRoom,
            });
          };

          const isDeleted =
            (chatroom.invisibleToUserIds?.length ?? 0) > 0 || chatroom.isClosed;
          return (
            <AnimatedSwipeable
              ref={swipeableRef}
              friction={2}
              overshootFriction={3}
              renderRightActions={renderUnarchiveButton}
            >
              <Pressable onPress={pressHandler}>
                <ChatRoomTile
                  createdAtTimestamp={chatroom.createdOn}
                  isDeleted={isDeleted}
                  isMessageSentBySelf={isMessageSentBySelf}
                  lastMessageDetails={lastMessage}
                  name={otherUser?.firstName ?? ''}
                  isUnread={
                    (selfUser?.lastReadTime ?? 0) <
                    (lastMessage?.createdAt ?? 0)
                  }
                  profilePicUrl={
                    isDeleted
                      ? 'https://res.cloudinary.com/schmooze/image/upload/v1694091788/contact-icon_cxpuc6.webp'
                      : otherUser?.profilePicUrl ?? ''
                  }
                />
              </Pressable>
            </AnimatedSwipeable>
          );
        }}
      />
    </View>
  );
};

export default ArchivedChatsScreen;
