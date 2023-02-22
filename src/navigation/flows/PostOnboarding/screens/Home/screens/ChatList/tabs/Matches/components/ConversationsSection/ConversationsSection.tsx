import { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { Layout } from 'react-native-reanimated';

import { Show, StyledText } from '@components';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';
import { ChatRoomTile, TileDivider } from '../../../../components';

import { useChatList, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import type { UserSentMessage } from '@types';

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data, isLoading, isError } = useChatList({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const isDataAvailable = !isLoading && !isError && !!data;
  const isListEmpty = isDataAvailable && data.length === 0;
  const isErrorWithNoData = isError && !data;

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

      // TODO: Pass last message as a route prop while navigating to chat screen.
      if (matchUser) {
        renderedList.push(
          <Animated.View
            key={matchUser.userId}
            layout={Layout}
            style={styles.tileWrapper}
          >
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              name={matchUser.firstName}
              profilePicUrl={matchUser.profilePicUrl}
            />
          </Animated.View>
        );

        if (hasDivider) {
          renderedList.push(<TileDivider key={`divider-${index}`} />);
        }
      }
    }
  }

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="h3">
        Conversations
      </StyledText>
      {/* TODO: Add loading */}
      <Show fallback={<ErrorFallback />} when={!isErrorWithNoData}>
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show when={isDataAvailable}>
            <View>{renderedList}</View>
          </Show>
        </Show>
      </Show>
    </View>
  );
};

export default ConversationsSection;
