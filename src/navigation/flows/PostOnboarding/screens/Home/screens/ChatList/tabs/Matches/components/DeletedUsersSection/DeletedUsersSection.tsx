import { ArrowIcon, Show, StyledText } from '@components';
import { Chatroom } from '@db';
import { colors } from '@foundation';
import {
  useChatListQuery,
  useRefreshOnScreenFocus,
  useUserDetailsQuery,
} from '@hooks';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '@navigation/flows/PostOnboarding/components';
import { Q } from '@nozbe/watermelondb';
import { useDatabase } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { ChatRoom, UserSentMessage } from '@types';
import { ReactNode, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ChatListScreenNavigationProp } from '../../../../types';
import ErrorFallback from '../ErrorFallback';
import styles from './styles';

const DeletedUsersSection = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const {
    data,
    refetch: refetchChatList,
    error,

    isError,
  } = useChatListQuery({
    chatListType: 'deleted',
    chatRoomType: 'both',
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const renderedList: ReactNode[] = [];

  const [isChatAvailable, setIsChatAvailable] = useState(false);

  useRefreshOnScreenFocus(refetchChatList);

  const database = useDatabase();
  const [chatList, setChatList] = useState<Chatroom[]>([]);

  const [isExpanded, setIsExpanded] = useState(false);

  const listLength = chatList?.length ?? 0;

  const isDataAvailable = isChatAvailable && !isError && !!chatList;

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('type', Q.oneOf(['MATCH', 'OUTREACH'])),
          Q.where('is_deleted', Q.eq(true))
        )
      )
      .then((chatrooms) => {
        const list = chatrooms as Chatroom[];
        const sortedList = list.sort((firstChatRoom, secondChatRoom) => {
          const first = JSON.parse(firstChatRoom.chatroom);
          const second = JSON.parse(secondChatRoom.chatroom);
          const firstRoomTimestamp =
            first.lastMessageDetails?.updatedAt ?? first.createdOn;
          const secondRoomTimestamp =
            second.lastMessageDetails?.updatedAt ?? second.createdOn;

          return secondRoomTimestamp - firstRoomTimestamp;
        });
        setChatList(sortedList as Chatroom[]);

        setIsChatAvailable(true);
      });
  }, [database, data]);

  for (let index = 0; index < listLength; index++) {
    const chatRoomDetails = JSON.parse(chatList[index].chatroom) as ChatRoom;

    const matchUser = chatRoomDetails.userList.find((user) => {
      return user.userId !== userId;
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

    const hasDivider = index !== listLength - 1;
    const isMessageSentBySelf = lastMessage?.senderId === userId;

    const navigateToChatScreen = () => {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: chatRoomDetails.chatRoomId,
          lastMessage: chatRoomDetails.lastMessageDetails,
        },
      });
    };

    if (matchUser) {
      renderedList.push(
        <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
          <ChatRoomTile
            key={chatRoomDetails.chatRoomId}
            isDeleted
            createdAtTimestamp={chatRoomDetails.createdOn}
            isMessageSentBySelf={isMessageSentBySelf}
            isUnread={false}
            lastMessageDetails={lastMessage}
            name={'Deleted User'}
            profilePicUrl={
              'https://res.cloudinary.com/schmooze/image/upload/v1694091788/contact-icon_cxpuc6.webp'
            }
          />
        </Pressable>
      );

      if (hasDivider) {
        renderedList.push(<ChatRoomTileDivider key={`divider-${index}`} />);
      }
    }
  }

  return (
    <Show when={listLength > 0}>
      <View style={styles.wrapper}>
        <Pressable
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            flex: 1,
            width: '100%',
          }}
          onPress={() => {
            setIsExpanded(!isExpanded);
          }}
        >
          <StyledText style={styles.heading} variant="b2-b">
            Deleted Users
          </StyledText>
          <View
            style={{
              transform: [
                {
                  rotate: isExpanded ? '-90deg' : '90deg',
                },
              ],
            }}
          >
            <ArrowIcon color={colors.black} size={16} />
          </View>
        </Pressable>
        {/* TODO: Add loading state. */}
        <Show
          when={!error}
          fallback={
            <ErrorFallback
              onRetryPress={() => {
                refetchChatList();
              }}
            />
          }
        >
          <Show when={isDataAvailable ? isExpanded : false}>
            <View>{renderedList}</View>
          </Show>
        </Show>
      </View>
    </Show>
  );
};

export default DeletedUsersSection;
