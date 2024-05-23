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
  sortChatRoomList,
  useAppAssets,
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

import { AnalyticsManager, EventEnum } from '@managers';
import { useRealm } from '@realm/react';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);

const ArchivedChatsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const realm = useRealm();
  useChatListQuery({
    chatListType: 'archived',
    chatRoomType: 'both',
  });
  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived == true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'FRIEND']
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects.map((m) =>
          JSON.parse(m.chatroom as string)
        ) as ChatRoom[]
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
        )
      );
    });

    // const listener = filteredObjects.addListener((collection, changes) => {
    //   // Handle changes here
    //   console.log('Collection changed:', collection);
    // });
    // return () => {
    //   // Clean up the listener when the component unmounts
    // };
  }, [realm]);
  const navigateToPrevScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsArchivedScreen,
      eventName: 'Navigate to Chats',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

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
          when={chatrooms ? chatrooms.length > 0 : false}
        >
          <NonEmptyChatsCard
            list={chatrooms}
            onTilePress={navigateToChatScreen}
            onRestoreSuccess={() => {
              console.log('restored');
            }}
          />
        </Show>
      </View>
    </ScreenFrame>
  );
};

const EmptyChatsCard = ({ onButtonPress }: EmptyChatsCardProps) => {
  return (
    <View style={styles.emptyCardWrapper}>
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
    </View>
  );
};

const NonEmptyChatsCard = ({
  list,
  onTilePress,
  onRestoreSuccess,
}: NonEmptyChatsCardProps) => {
  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      onRestoreSuccess();
    },
  });
  const swipeableRef = useRef<Swipeable>(null);
  const renderItem = ({ chatRoomDetails }: { chatRoomDetails: ChatRoom }) => {
    const otherUser = chatRoomDetails.userList.find((user) => {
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
    const isMessageSentBySelf = lastMessage?.senderId === userId;
    const pressHandler = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsArchivedScreen,
        eventName: 'Open Chat',
        properties: { chatRoomId: chatRoomDetails.chatRoomId },
      });
      onTilePress({
        chatRoomId: chatRoomDetails.chatRoomId,
        lastMessage: chatRoomDetails.lastMessageDetails,
      });
    };

    const unarchiveChatRoom = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsArchivedScreen,
        eventName: 'Restore Chat',
        properties: { chatRoomId: chatRoomDetails.chatRoomId },
      });
      if (swipeableRef.current) swipeableRef.current.close();
      mutate({
        chatRoomId: chatRoomDetails.chatRoomId,
        chatRoomType: 'archived',
        chatType: 'both',
        chatroomOriginalType: chatRoomDetails.type,
        chatroomOriginalStatus: chatRoomDetails.lastMessageDetails
          ? 'nonEmpty'
          : 'empty',
      });
    };

    const renderUnarchiveButton = (
      _,
      dragAnimatedValue: Animated.AnimatedInterpolation<number | string>
    ) => {
      return renderSwipeActionButton({
        dragAnimatedValue,
        color: colors.semantics.aquaGreen,
        label: 'Restore',
        IconComponent: () => <RestoreIcon color={colors.common.white} />,
        onPress: unarchiveChatRoom,
        labelColor: colors.common.white,
      });
    };

    const isDeleted =
      (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
      chatRoomDetails.isClosed;
    return (
      <AnimatedSwipeable
        ref={swipeableRef}
        containerStyle={{ paddingLeft: 20 }}
        friction={2}
        overshootFriction={3}
        renderRightActions={renderUnarchiveButton}
      >
        <Pressable onPress={pressHandler}>
          <ChatRoomTile
            createdAtTimestamp={chatRoomDetails.createdOn}
            isDeleted={isDeleted}
            isMessageSentBySelf={isMessageSentBySelf}
            lastMessageDetails={lastMessage}
            name={otherUser?.firstName ?? ''}
            otherUserId={otherUser?.userId ?? 0}
            isUnread={
              (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
              lastMessage?.senderId != selfUser?.userId
            }
            profilePicUrl={
              isDeleted ? icon ?? '' : otherUser?.profilePicUrl ?? ''
            }
          />
        </Pressable>
      </AnimatedSwipeable>
    );
  };

  return (
    <View style={[styles.card, styles.nonEmptyCard]}>
      <StyledText style={{ paddingLeft: 20 }} variant="h4">
        Swipe to restore chats
      </StyledText>
      <FlashList
        ItemSeparatorComponent={ChatRoomTileDivider}
        data={list}
        estimatedItemSize={dimensions[21]}
        renderItem={({ item }) => {
          return renderItem({ chatRoomDetails: item });
        }}
      />
    </View>
  );
};

export default ArchivedChatsScreen;
