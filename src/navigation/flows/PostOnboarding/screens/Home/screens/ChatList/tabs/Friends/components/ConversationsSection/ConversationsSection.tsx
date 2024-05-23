import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated as RNAnimated,
  Pressable,
  View,
  Dimensions,
} from 'react-native';
import Animated from 'react-native-reanimated';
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
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import {
  sortChatRoomList,
  useAppAssets,
  useArchiveChatRoomMutation,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';

import { renderSwipeActionButton } from '../../../../../../../../utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { ChatRoom, UserSentMessage } from '@types';
import type { ChatListScreenNavigationProp } from '../../../../types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useRealm } from '@realm/react';
import MiniInviteCard from '../MiniInviteCard';
import InviteFriendsCard from '../InviteFriendsCard';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);
const screenHeight = Dimensions.get('screen').height;

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: icon } = useAppAssets({
    select: (data) => data.other['pause-account.gif'],
  });
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  // TODO: Handle cases of archived/deleted chatrooms.
  const {
    // data,
    isLoading,
    isError,
    refetch: refetchChatList,
  } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['FRIEND']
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

  const swipeableRef = useRef<Swipeable>(null);

  const isDataAvailable = !isLoading && !isError && !!chatrooms;
  const isListEmpty = isDataAvailable ? chatrooms.length === 0 : true;
  const isErrorWithNoData = isError && !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      refetchChatList();
    },
  });

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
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
        if (swipeableRef.current) swipeableRef.current.close();
        mutate({
          chatRoomId: chatRoomDetails.chatRoomId,
          chatRoomType: 'friends',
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

      if (friendUser) {
        renderedList.push(
          <AnimatedSwipeable
            key={friendUser.userId}
            ref={swipeableRef}
            friction={2}
            overshootFriction={3}
            renderRightActions={renderArchiveButton}
          >
            <Pressable
              style={styles.tileWrapper}
              onPress={navigateToChatScreen}
            >
              <ChatRoomTile
                createdAtTimestamp={chatRoomDetails.createdOn}
                isCatfish={isCatfish}
                isDeleted={isDeleted}
                isMessageSentBySelf={isMessageSentBySelf}
                lastMessageDetails={lastMessage}
                name={friendUser.firstName}
                otherUserId={friendUser.userId}
                isUnread={
                  (selfUser?.lastReadTime ?? 0) <
                    (lastMessage?.createdAt ?? 0) &&
                  lastMessage?.senderId !== selfUser?.userId
                }
                profilePicUrl={
                  isDeleted ? icon ?? '' : friendUser.profilePicUrl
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
          <Show
            fallback={<ErrorFallback onRetryPress={refetchChatList} />}
            when={!isErrorWithNoData}
          >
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
