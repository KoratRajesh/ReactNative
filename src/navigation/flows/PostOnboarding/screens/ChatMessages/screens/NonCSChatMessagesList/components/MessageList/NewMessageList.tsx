import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { Show } from '@components';
import Message from '../Message';

import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';
import { useDatabase } from '@providers';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import { Message as DBMessage } from '@db';

import { Message as ChatMessage } from '@types';
import { getIsOnSameDay } from '@utils';
import { useUpdateLastReadTimeMutation } from '@hooks';
import withObservables from '@nozbe/with-observables';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserName,
  selfId,
  avatarUrl,
}: Props) => {
  const { fetchNextPage } = useChatMessagesQuery({
    chatRoomId,
    mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
  });

  const database = useDatabase();

  const { data: chatroom } = useChatRoomDetailsQuery({
    roomId: chatRoomId,
  });
  const { mutate } = useUpdateLastReadTimeMutation();
  const messagesCollection = database.collections.get('messages');

  const [pageCount, setPageCount] = useState(1);

  const messagesQuery = messagesCollection.query(
    Q.where('chatroom_id', Q.eq(chatRoomId)),
    Q.sortBy('created_at', Q.desc),
    Q.take(pageCount * 20)
  );
  console.log('rerender');
  console.log(pageCount);
  const onFetchNextPage = () => {
    fetchNextPage();
    console.log('next page');
    setPageCount((prev) => {
      return prev + 1;
    });
  };
  useEffect(() => {
    mutate({
      chatRoomId: chatRoomId,
      isCustomerSupport: false,
    });
  }, [chatRoomId, mutate]);
  return (
    <MessagesObserver
      avatarUrl={avatarUrl}
      chatRoomId={chatRoomId}
      createdOn={chatroom?.createdOn}
      lastMessage={lastMessage}
      messagesQuery={messagesQuery}
      mutate={mutate}
      otherUserName={otherUserName}
      selfId={selfId}
      isDeleted={
        (chatroom?.isClosed ||
          (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
        false
      }
      onFetchNextPage={onFetchNextPage}
    />
  );
};

const MessagesObserver = withObservables(
  ['messagesQuery'],
  ({ messagesQuery }) => ({
    messages: messagesQuery,
  })
)(
  ({
    messages,
    createdOn,
    lastMessage,
    chatRoomId,
    otherUserName,
    selfId,
    avatarUrl,
    isDeleted,
    onFetchNextPage,
  }: {
    messages: DBMessage[];
    createdOn: number;
    chatRoomId;
    lastMessage;
    otherUserName;
    selfId;
    avatarUrl;
    isDeleted;
    onFetchNextPage;
  }) => {
    const isclosetobottom = ({
      layoutmeasurement,
      contentoffset,
      contentsize,
    }) => {
      const paddingtobottom = 90; //distance from the bottom you want it to trigger.
      return (
        layoutmeasurement.height + contentoffset.y >=
        contentsize.height - paddingtobottom
      );
    };
    const dataMap = useMemo(() => {
      return {};
    }, []);
    const processMessages = useCallback(
      (messages: DBMessage[]) => {
        const parsedMessages: ChatMessage[] = [];

        let nextMessageTime = null;
        for (let index = 0; index < messages.length; index++) {
          const doc = messages[index];

          const currentMessageTime = doc.createdAt;
          const isOnSameDay = nextMessageTime
            ? getIsOnSameDay(nextMessageTime, currentMessageTime)
            : false;

          if (index !== 0 && !isOnSameDay && nextMessageTime) {
            parsedMessages.push({
              type: 'dateStamp',
              time: nextMessageTime ?? 0,
            });
          }
          nextMessageTime = currentMessageTime;
          const data = JSON.parse(doc.chatMessage) as ChatMessage;
          parsedMessages.push(data);
          if (data.type !== 'dateStamp') dataMap[data.messageId] = doc;
          if (doc.type === 'matchCompatibility' || doc.type === 'bffMatch') {
            parsedMessages.push({
              type: 'dateStamp',
              time: createdOn ?? 0,
            });
          }
        }

        return parsedMessages;
      },
      [createdOn, dataMap]
    );
    const messageList = processMessages(messages);

    return (
      <FlashList
        // ref={listRef}
        inverted
        contentContainerStyle={styles.list}
        data={messageList}
        estimatedItemSize={40}
        getItemType={(item) => item.type}
        initialScrollIndex={0}
        scrollEventThrottle={1000}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={() => {
          const isLastMessageVisible =
            messageList.length === 0 && !!lastMessage;

          return (
            <Show when={false}>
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
                    isDeletedChatroom={isDeleted ?? false}
                    otherUserName={otherUserName ?? ''}
                    selfUserId={selfId}
                  />
                </Show>
              </View>
            </Show>
          );
        }}
        keyExtractor={(item) => {
          if (item.type === 'dateStamp') {
            return item.time.toString();
          } else {
            if (item.messageId) {
              return item.messageId;
            } else {
              return item.createdAt.toString();
            }
          }
        }}
        renderItem={({ item }) => {
          if (item.type === 'dateStamp') {
            return (
              <Message
                avatarUrl={avatarUrl}
                chatRoomId={chatRoomId}
                data={item}
                isDeletedChatroom={isDeleted}
                otherUserName={otherUserName ?? ''}
                selfUserId={selfId}
              />
            );
          }
          return (
            <MessageObserver
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              isDeletedChatroom={isDeleted}
              message={dataMap[item.messageId]}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
            />
          );
        }}
        onScroll={(event) => {
          if (
            isclosetobottom({
              contentoffset: event.nativeEvent.contentOffset,
              contentsize: event.nativeEvent.contentSize,
              layoutmeasurement: event.nativeEvent.layoutMeasurement,
            })
          ) {
            console.log('fetching next page');
            onFetchNextPage();
          }
        }}
        // onEndReached={onFetchNextPage}
      />
    );
  }
);

const MessageObserver = withObservables(['message'], ({ message }) => ({
  message,
}))(
  ({
    message,
    avatarUrl,
    chatRoomId,

    isDeletedChatroom,
    otherUserName,
    selfUserId,
  }: {
    message;
    avatarUrl;
    chatRoomId;

    isDeletedChatroom;
    otherUserName;
    selfUserId;
  }) => {
    const messageData = JSON.parse(message.chatMessage) as ChatMessage;
    return (
      <Message
        avatarUrl={avatarUrl}
        chatRoomId={chatRoomId}
        data={messageData}
        isDeletedChatroom={isDeletedChatroom}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
      />
    );
  }
);

export default MessageList;
