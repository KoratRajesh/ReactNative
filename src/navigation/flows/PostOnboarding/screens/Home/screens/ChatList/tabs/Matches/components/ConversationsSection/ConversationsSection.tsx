import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated as RNAnimated, Pressable, View } from 'react-native';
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
import type { ChatRoom, UserSentMessage } from '@types';
import type { ChatListScreenNavigationProp } from '../../../../types';
import { Q } from '@nozbe/watermelondb';
import { useDatabase } from '@providers';
import { Chatroom } from '@db';
import { useUpdateLastReadTimeMutation } from '@hooks';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  // TODO: Handle cases of archived/deleted chatrooms.
  const { data, isError, refetch, isRefetching } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const [isChatAvailable, setIsChatAvailable] = useState(false);

  const swipeableRef = useRef<Swipeable>(null);

  useRefreshOnScreenFocus(refetch);

  const database = useDatabase();
  const [chatList, setChatList] = useState<Chatroom[]>([]);

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('type', Q.oneOf(['MATCH', 'OUTREACH'])),
          Q.where('is_archived', false),
          Q.where('last_message_details', Q.notEq(null)),
          Q.where('is_deleted', Q.notEq(true))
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
  }, [database, data, isRefetching]);

  const isDataAvailable = isChatAvailable && !isError && !!chatList;
  const isListEmpty = isDataAvailable && chatList.length === 0;
  const isErrorWithNoData = isError && !chatList;
  const hasMoreThan10Rooms = chatList ? chatList.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      refetchChatList();
    },
  });

  const refetchChatList = () => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('type', Q.oneOf(['MATCH', 'OUTREACH'])),
          Q.where('is_archived', false),
          Q.where('last_message_details', Q.notEq(null)),
          Q.where('is_deleted', Q.notEq(true))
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
  };
  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const renderedList: ReactNode[] = [];

  if (isDataAvailable && userId) {
    const maxChatrooms = Math.min(maxVisibleCount, chatList.length);

    for (let index = 0; index < maxChatrooms; index++) {
      const chatRoomDetails = JSON.parse(chatList[index].chatroom) as ChatRoom;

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
                isUnread={
                  (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0)
                }
                profilePicUrl={
                  isDeleted
                    ? 'https://res.cloudinary.com/schmooze/image/upload/v1694091788/contact-icon_cxpuc6.webp'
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
              refetchChatList();
            }}
          />
        }
      >
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show when={isDataAvailable}>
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
