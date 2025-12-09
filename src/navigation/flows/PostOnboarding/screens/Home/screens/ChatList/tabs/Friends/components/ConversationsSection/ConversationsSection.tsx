import { ForwardIcon, Show, StyledText, TextButton } from '@components';
import { sortChatRoomList, useAppAssets, useUserDetailsQuery } from '@hooks';
import type {
  ChatRoom,
  DBChatroom,
  MatchActionType,
  UserSentMessage,
} from '@types';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import { getChatroomsWithListener } from '@db';
import { dimensions } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import type { ChatListScreenNavigationProp } from '../../../../types';
import ErrorFallback from '../ErrorFallback';
import InviteFriendsCard from '../InviteFriendsCard';
import MiniInviteCard from '../MiniInviteCard';
import styles from './styles';
import type { Props } from './types';

const screenHeight = Dimensions.get('screen').height;

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: icon } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  // TODO: Handle cases of archived/deleted chatrooms.

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const db = useSQLiteContext();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const setupFriendChatrooms = async (event: DatabaseChangeEvent | null) => {
      if (event == null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(async () => {
          try {
            const { chatrooms: initialChatrooms } =
              await getChatroomsWithListener(db, ['FRIEND'], false, {
                offset: 0,
                limit: Math.max(maxVisibleCount, 10),
              });

            const mapChatrooms = (dbChatrooms: DBChatroom[]) => {
              return dbChatrooms.map((m) =>
                JSON.parse(m.chatroom as string)
              ) as ChatRoom[];
            };

            setChatrooms(sortChatRoomList(mapChatrooms(initialChatrooms)));
          } catch (error) {
            console.error('Error setting up friend chatrooms:', error);
          }
        }, 100);
      }
    };

    setupFriendChatrooms(null);
    const removeListener = addDatabaseChangeListener(setupFriendChatrooms);
    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, maxVisibleCount]);

  const isDataAvailable = !!chatrooms;
  const isListEmpty = isDataAvailable ? chatrooms.length === 0 : true;
  const isErrorWithNoData = !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const renderedList: ReactNode[] = [];
  if (isDataAvailable && userId) {
    const maxChatrooms = Math.min(maxVisibleCount, chatrooms.length);

    for (let index = 0; index < maxChatrooms; index++) {
      const chatRoomDetails = chatrooms[index];
      const friendUser = chatRoomDetails.userList.find((user) => {
        return user.userId !== userId;
      });
      const selfUser = chatRoomDetails.userList.find((user) => {
        return user.userId === userId;
      });
      const isCatfish = false;

      let lastMessage: UserSentMessage | null = null;
      if (chatRoomDetails.lastMessageDetails) {
        switch (chatRoomDetails.lastMessageDetails.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply':
          case 'profileSectionReply':
          case 'povReply':
            lastMessage = chatRoomDetails.lastMessageDetails;
        }
      }

      const hasDivider = index !== maxChatrooms - 1;
      const isMessageSentBySelf = lastMessage?.senderId === userId;
      const navigateToChatScreen = () => {
        if (seenMutationtimeout.current) {
          clearTimeout(seenMutationtimeout.current);
        }
        seenMutationtimeout.current = setTimeout(
          () =>
            lastReadMutate({
              chatRoomId: chatRoomDetails.chatRoomId,
              isCustomerSupport: false,
            }),
          500
        );
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: chatRoomDetails.chatRoomId,
            lastMessage: chatRoomDetails.lastMessageDetails,
          },
        });
      };

      const isDeleted =
        (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
        chatRoomDetails.isClosed;

      const usermatchType: MatchActionType | undefined = (
        chatRoomDetails as Partial<{ u1MatchActionType: MatchActionType }>
      )?.u1MatchActionType;

      if (friendUser) {
        renderedList.push(
          <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isCatfish={isCatfish}
              isDeleted={isDeleted}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              matchtype={usermatchType}
              name={friendUser.firstName}
              otherUserId={friendUser.userId}
              profilePicUrl={isDeleted ? icon ?? '' : friendUser.profilePicUrl}
              isUnread={
                (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
                lastMessage?.senderId !== selfUser?.userId
              }
            />
          </Pressable>
        );

        if (hasDivider) {
          renderedList.push(<ChatRoomTileDivider key={`divider-${index}`} />);
        }
      }
    }
  }

  return (
    <Show
      when={!isListEmpty}
      fallback={
        <View style={{ height: screenHeight * 0.75, justifyContent: 'center' }}>
          <InviteFriendsCard />
        </View>
      }
    >
      <>
        <MiniInviteCard />
        <View style={styles.wrapper}>
          <StyledText style={styles.heading} variant="b2-b">
            Conversations
          </StyledText>
          {/* TODO: Add loading state. */}
          <Show fallback={<ErrorFallback />} when={!isErrorWithNoData}>
            <Show when={isDataAvailable}>
              <>
                <View>{renderedList}</View>
                <Show when={hasMoreThan10Rooms}>
                  <SeeMoreButton />
                </Show>
              </>
            </Show>
          </Show>
        </View>
      </>
    </Show>
  );
};

const SeeMoreButton = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToAllChatsScreen = () => {
    navigation.navigate('AllChats', { type: 'friends' });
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
