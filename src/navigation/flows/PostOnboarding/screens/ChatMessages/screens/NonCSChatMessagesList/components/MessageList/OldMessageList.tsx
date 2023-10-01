import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { Show } from '@components';
import Message from '../Message';

import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';

import { useRef } from 'react';

import { Message as ChatMessage } from '@types';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserName,
  selfId,
  avatarUrl,
}: Props) => {
  const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
    chatRoomId,
    mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
  });
  const messagesList = data?.pages.flat(1) ?? [];

  const listRef = useRef<FlashList<ChatMessage> | null>(null);

  const { data: chatroom } = useChatRoomDetailsQuery({
    roomId: chatRoomId,
  });

  // useEffect(() => {
  //   DeviceEventEmitter.addListener('sentMessage', (message: ChatMessage) => {
  //     const newMessage = message as ChatMessage;
  //     if (newMessage.type === 'dateStamp') return;
  //     console.log('newMessage', newMessage);
  //     const contains =
  //       chatMessages.length === 0
  //         ? false
  //         : chatMessages[0].type === 'dateStamp'
  //         ? false
  //         : chatMessages[0].messageId === newMessage.messageId;
  //     if (!contains) {
  //       setChatMessages((prevMessages) => [newMessage, ...prevMessages]);
  //       console.log('adding');
  //     }
  //   });
  // }, []);
  const listFooterComponent = () => {
    const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;

    return (
      <Show when={isFetching}>
        <View>
          <ActivityIndicator
            color={colors.vampireBlack}
            style={styles.spinnerWrapper}
          />
          <Show when={isLastMessageVisible}>
            <Message
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              data={lastMessage!}
              isDeletedChatroom={chatroom?.isDeleted ?? false}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
            />
          </Show>
        </View>
      </Show>
    );
  };
  const renderItem = ({ item }) => {
    return (
      <Message
        avatarUrl={avatarUrl}
        chatRoomId={chatRoomId}
        data={item}
        otherUserName={otherUserName ?? ''}
        selfUserId={selfId}
        isDeletedChatroom={
          (chatroom?.isClosed ||
            (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
          false
        }
      />
    );
  };
  const keyExtractor = (item) => {
    if (item.type === 'dateStamp') {
      return item.time.toString();
    } else {
      if (item.messageId) {
        return item.messageId;
      } else {
        return item.createdAt.toString();
      }
    }
  };

  /**
   * TODO: Evaluate estimated item size. Current value is from list with 2
   * messages
   */
  return (
    <FlashList
      ref={listRef}
      inverted
      ListFooterComponent={listFooterComponent}
      contentContainerStyle={styles.list}
      data={messagesList}
      estimatedItemSize={40}
      getItemType={(item) => item.type}
      initialScrollIndex={0}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      onEndReached={fetchNextPage}
      onEndReachedThreshold={0.3}
    />
  );
};

export default MessageList;
