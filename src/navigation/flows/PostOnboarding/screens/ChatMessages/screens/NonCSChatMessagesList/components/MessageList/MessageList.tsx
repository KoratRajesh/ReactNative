import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { Show } from '@components';
import Message from '../Message';

import { useChatMessagesQuery } from '@hooks';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';
import { useDatabase } from '@providers';
import { useEffect, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import { Message as DBMessage } from '@db';

import { Message as ChatMessage } from '@types';
import { getIsOnSameDay } from '@utils';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserName,
  selfId,
}: Props) => {
  const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
    chatRoomId,
    mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
  });
  const messagesList = data?.pages.flat(1) ?? [];

  const database = useDatabase();

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    database
      .get('messages')
      .query(
        Q.where('chatroom_id', Q.eq(chatRoomId)),
        Q.sortBy('created_at', Q.desc)
      )
      .then((messages) => {
        processMessages(messages as DBMessage[]);
      });
  }, [database, chatRoomId, data]);

  const processMessages = (messages: DBMessage[]) => {
    const parsedMessages: ChatMessage[] = [];

    let nextMessageTime = null;
    for (let index = 0; index < messages.length; index++) {
      const doc = messages[index];

      const currentMessageTime = doc.createdAt;
      const isOnSameDay = nextMessageTime
        ? getIsOnSameDay(nextMessageTime, currentMessageTime)
        : false;

      /**
       * This block appends an extra object representing day breaks in messages if the
       * current message was the first to be sent on a new day.
       *
       * If the current message is "humor match card", it is the first message in the
       * chatroom. The first exchanged message comes after this message. So, if a
       * message exists after humor match card, the date of first message also needs to
       * be displayed.
       *
       * The second check ensures that timestamp data is added only if current message
       * is not last in the chatroom and the current and next message are sent on
       * different days.
       */
      if (
        nextMessageTime &&
        (doc.type === 'humorMatchCard' || (index !== 0 && !isOnSameDay))
      ) {
        parsedMessages.push({
          type: 'dateStamp',
          time: nextMessageTime,
        });
      }
      nextMessageTime = currentMessageTime;

      parsedMessages.push(JSON.parse(doc.chatMessage) as ChatMessage);
    }
    setMessages(parsedMessages);
  };
  /**
   * TODO: Evaluate estimated item size. Current value is from list with 2
   * messages
   */
  return (
    <FlashList
      inverted
      contentContainerStyle={styles.list}
      data={messages}
      estimatedItemSize={40}
      // getItemType={getMessageType}
      initialScrollIndex={0}
      showsVerticalScrollIndicator={false}
      ListFooterComponent={() => {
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
                  chatRoomId={chatRoomId}
                  data={lastMessage!}
                  otherUserName={otherUserName ?? ''}
                  selfUserId={selfId}
                />
              </Show>
            </View>
          </Show>
        );
      }}
      renderItem={({ item }) => {
        return (
          <Message
            chatRoomId={chatRoomId}
            data={item}
            otherUserName={otherUserName ?? ''}
            selfUserId={selfId}
          />
        );
      }}
      onEndReached={fetchNextPage}
    />
  );
};

export default MessageList;
