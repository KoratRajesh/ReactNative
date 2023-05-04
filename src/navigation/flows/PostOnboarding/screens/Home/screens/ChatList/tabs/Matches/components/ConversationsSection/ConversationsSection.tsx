import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Layout } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

import {
  ChatRoomTile,
  ChatRoomTileDivider,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';

import { useChatListQuery, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { UserSentMessage } from '@types';
import type { ChatListScreenNavigationProp } from '../../../../types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  // TODO: Handle cases of archived/deleted chatrooms.
  const {
    data,
    isLoading,
    isError,
    refetch: refetchChatList,
  } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const isDataAvailable = !isLoading && !isError && !!data;
  const isListEmpty = isDataAvailable && data.length === 0;
  const isErrorWithNoData = isError && !data;
  const hasMoreThan10Rooms = data ? data.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const renderedList: ReactNode[] = [];
  if (isDataAvailable && userId) {
    const maxChatrooms = Math.min(maxVisibleCount, data.length);

    for (let index = 0; index < maxChatrooms; index++) {
      const chatRoomDetails = data[index];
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

      const hasDivider = index !== maxChatrooms - 1;
      const isMessageSentBySelf = lastMessage?.senderId === userId;

      const navigateToChatScreen = () => {
        navigation.navigate('ChatMessages', {
          chatRoomId: chatRoomDetails.chatRoomId,
          lastMessage: chatRoomDetails.lastMessageDetails,
        });
      };

      if (matchUser) {
        renderedList.push(
          <AnimatedPressable
            key={matchUser.userId}
            layout={Layout}
            style={styles.tileWrapper}
            onPress={navigateToChatScreen}
          >
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              name={matchUser.firstName}
              profilePicUrl={matchUser.profilePicUrl}
            />
          </AnimatedPressable>
        );

        if (hasDivider) {
          renderedList.push(<ChatRoomTileDivider key={`divider-${index}`} />);
        }
      }
    }
  }

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="h3">
        Conversations
      </StyledText>
      {/* TODO: Add loading state. */}
      <Show
        fallback={<ErrorFallback onRetryPress={refetchChatList} />}
        when={!isErrorWithNoData}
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
