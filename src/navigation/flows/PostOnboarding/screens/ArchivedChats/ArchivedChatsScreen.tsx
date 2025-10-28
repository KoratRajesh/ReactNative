import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import type {
  ChatRoom,
  DBChatroom,
  MatchChatRoom,
  DateStampMessage,
  MatchActionType,
  Message,
  UserSentMessage,
} from '@types';
import { ChatRoomTile, ChatRoomTileDivider } from '../../components';
import type {
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
} from './types';
import { Modal, Pressable, View } from 'react-native';
import { dimensions, gridSystem, constants } from '@foundation';
import { sortChatRoomList, useAppAssets, useUserDetailsQuery } from '@hooks';
import { useEffect, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { FlashList } from '@shopify/flash-list';
import styles from './styles';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { getChatroomsWithListener } from '@db';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import RematchUserDeleteModal from '../Home/screens/ChatList/tabs/Matches/components/RematchUserDeleteModal';

const ArchivedChatsScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const bottomStyle = { paddingBottom: Math.max(bottom, dimensions[10]) };
  const db = useSQLiteContext();

  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const isFocused = useIsFocused();
  const [userName, setUserName] = useState('');

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const { data: selfUserId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const setupArchivedChatrooms = async (
      event: DatabaseChangeEvent | null
    ) => {
      if (event == null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(async () => {
          try {
            const { chatrooms: initialChatrooms } =
              await getChatroomsWithListener(
                db,
                ['OUTREACH', 'EXTERNAL', 'MATCH', 'FRIEND', 'REWARDS'],
                true
              );

            const filterChatrooms = (dbChatrooms: DBChatroom[]) => {
              return dbChatrooms
                .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
                .filter((chatroom) => {
                  const msLeft =
                    chatroom.type === 'MATCH'
                      ? ((chatroom as MatchChatRoom).expireAfter ??
                          (chatroom?.createdOn ?? 0) +
                            constants.MS_IN_TWO_DAYS) - Date.now()
                      : (chatroom?.createdOn ?? 0) +
                        constants.MS_IN_TWO_DAYS -
                        Date.now();

                  const isDismissed =
                    chatroom.dismissedUserIds?.includes(selfUserId);
                  const hasLastMessage = !!chatroom?.lastMessageDetails;
                  if (msLeft < 0 && !hasLastMessage && isDismissed)
                    return false;
                  return true;
                });
            };

            setChatrooms(sortChatRoomList(filterChatrooms(initialChatrooms)));
          } catch (error) {
            console.error('Error setting up archived chatrooms:', error);
          }
        }, 100);
      }
    };

    setupArchivedChatrooms(null);
    const removeListener = addDatabaseChangeListener(setupArchivedChatrooms);
    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, selfUserId]);
  const navigateToPrevScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsArchivedScreen,
      eventName: 'Navigate to Chats',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onUserDeleted = () => {
    setShowDeleteUserModal(true);
  };

  const navigateToChatScreen = (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    chatRoomData?: ChatRoom;
    userName?: string;
    userId?: number;
  }) => {
    const chatData = data?.chatRoomData;
    if (chatData && chatData.type === 'MATCH') {
      const isDeleted =
        (chatData.invisibleToUserIds?.length ?? 0) > 0 || chatData.isClosed;
      const expiryAt =
        chatData?.expireAfter ??
        (chatData?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS;
      const msLeft = expiryAt - Date.now();
      const hasMessage = !!chatData?.lastMessageDetails;
      const isExpired = !hasMessage && msLeft <= 0;
      setUserName(data.userName ?? '');
      if (!isDeleted && isExpired) {
        navigation.navigate('MatchProfile', {
          chatRoomId: data.chatRoomId,
          userId: data.userId ?? -1,
          showRematch: true,
          name: data.userName ?? '',
          lastMessage: chatData?.lastMessageDetails,
          createdOn: chatData?.createdOn,
          usermatchType: chatData?.u1MatchActionType,
          showDeletedModal: onUserDeleted,
        });
      } else {
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: data.chatRoomId,
            lastMessage: data.lastMessage,
          },
        });
      }
    } else {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage,
        },
      });
    }
  };

  return (
    <ScreenFrame screenName="Archived chats screen">
      <View style={[styles.wrapper, bottomStyle]}>
        <View style={[styles.header, wrapperStyle]}>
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
              return;
            }}
          />
        </Show>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showDeleteUserModal ? isFocused : false}
      >
        <RematchUserDeleteModal
          name={userName}
          onDismiss={() => {
            setShowDeleteUserModal(false);
          }}
        />
      </Modal>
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
          <PrimaryButton label="Go to chats" onPress={onButtonPress} />
        </View>
      </View>
    </View>
  );
};

const NonEmptyChatsCard = ({ list, onTilePress }: NonEmptyChatsCardProps) => {
  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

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
        chatRoomData: chatRoomDetails,
        userName: otherUser?.firstName ?? '',
        userId: otherUser?.userId ?? 0,
      });
    };

    const isDeleted =
      (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
      chatRoomDetails.isClosed;

    const isExpired: boolean =
      chatRoomDetails?.type === 'MATCH' &&
      !chatRoomDetails?.lastMessageDetails &&
      (chatRoomDetails?.expireAfter ??
        (chatRoomDetails?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
        Date.now() <=
        0;
    const usermatchType: MatchActionType | undefined = (
      chatRoomDetails as Partial<{ u1MatchActionType: MatchActionType }>
    )?.u1MatchActionType;

    return (
      <Pressable style={{ paddingLeft: 20 }} onPress={pressHandler}>
        <ChatRoomTile
          createdAtTimestamp={chatRoomDetails.createdOn}
          isDeleted={isDeleted}
          isExpired={isExpired}
          isMessageSentBySelf={isMessageSentBySelf}
          lastMessageDetails={lastMessage}
          matchtype={usermatchType}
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
    );
  };
  const divider = () => {
    return (
      <View style={{ paddingHorizontal: 20 }}>
        <ChatRoomTileDivider />
      </View>
    );
  };

  return (
    <View style={[styles.card, styles.nonEmptyCard]}>
      <FlashList
        ItemSeparatorComponent={divider}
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
