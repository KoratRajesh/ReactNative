import { ReactNode, useRef } from 'react';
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

import NoChatRoomFallback from '../NoChatRoomFallback';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import { useArchiveChatRoomMutation, useUserDetailsQuery } from '@hooks';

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
import withObservables from '@nozbe/with-observables';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);

const ObservableConversationsSection = ({ maxVisibleCount }: Props) => {
  const database = useDatabase();

  //   useChatListQuery({
  //     chatListType: 'matchesAndOutreach',
  //     chatRoomType: 'nonEmpty',
  //   });
  const chatroomsCollection = database.collections.get('chatrooms');
  const chatroomsQuery = chatroomsCollection.query(
    Q.and(
      Q.where('type', Q.oneOf(['MATCH', 'OUTREACH', 'EXTERNAL'])),
      Q.where('is_archived', false),
      Q.where('last_message_details', Q.notEq(null)),
      Q.where('is_deleted', Q.notEq(true))
    )
  );

  // TODO: Handle cases of archived/deleted chatrooms.

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="b2-b">
        Conversations
      </StyledText>
      {/* TODO: Add loading state. */}

      <ChatListObserver
        chatroomsQuery={chatroomsQuery}
        maxVisibleCount={maxVisibleCount}
      />
    </View>
  );
};

const ChatListObserver = withObservables(
  ['chatroomsQuery'],
  ({ chatroomsQuery }) => ({
    chatrooms: chatroomsQuery,
  })
)(
  ({
    chatrooms,
    maxVisibleCount,
  }: {
    chatrooms: Chatroom[];
    maxVisibleCount: number;
  }) => {
    const { data: userId } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });

    const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
    const navigation = useNavigation<ChatListScreenNavigationProp>();

    const { mutate } = useArchiveChatRoomMutation({
      onSuccess: () => {
        //   refetchChatList();
      },
    });

    // Sort the chatrooms
    const sortedChatrooms = chatrooms.sort((firstChatRoom, secondChatRoom) => {
      const first = JSON.parse(firstChatRoom.chatroom);
      const second = JSON.parse(secondChatRoom.chatroom);
      const firstRoomTimestamp =
        first.lastMessageDetails?.updatedAt ?? first.createdOn;
      const secondRoomTimestamp =
        second.lastMessageDetails?.updatedAt ?? second.createdOn;

      return secondRoomTimestamp - firstRoomTimestamp;
    });

    const renderedList: ReactNode[] = [];

    if (userId) {
      const maxChatrooms = Math.min(10, sortedChatrooms.length);
      const swipeableRef = useRef<Swipeable>(null);
      for (let index = 0; index < maxChatrooms; index++) {
        const chatRoomDetails = JSON.parse(
          sortedChatrooms[index].chatroom
        ) as ChatRoom;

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
          (chatRoomDetails?.invisibleToUserIds?.length ?? 0) > 0;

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
                    lastMessage?.senderId !== selfUser?.userId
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
      <Show
        fallback={<NoChatRoomFallback />}
        when={sortedChatrooms.length !== 0}
      >
        <Show when={!!sortedChatrooms}>
          <>
            <View>{renderedList}</View>
            <Show when={sortedChatrooms.length > maxVisibleCount}>
              <SeeMoreButton />
            </Show>
          </>
        </Show>
      </Show>
    );
    // Use the sorted chatrooms to render your component
  }
);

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

export default ObservableConversationsSection;
