import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';

import { BottomSheetRef, Show } from '@components';
import Message from '../Message';

import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';

import { useUpdateLastReadTimeMutation } from '@hooks';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { useRealm } from '@realm/react';
import { DBMessage, Message as ChatMessage } from '@types';
import { getIsOnSameDay } from '@utils';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserName,
  selfId,
  avatarUrl,
}: Props) => {
  const { data, fetchNextPage, isFetching, hasNextPage } = useChatMessagesQuery(
    {
      chatRoomId,
      mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
    }
  );

  const realm = useRealm();

  const [messages, setMessages] = useState([] as DBMessage[]);
  // const queryClient = useQueryClient();

  // const configData = queryClient.getQueryData<InitData>(
  //   QueryKeyGenerator.InitData()
  // );
  useEffect(() => {
    const messageObject = realm.objects('Message');
    const filteredObjects = messageObject
      .filtered('chatroomId == $0', chatRoomId)
      .sorted('createdAt', true);

    setMessages(filteredObjects);
    filteredObjects.addListener((collection) => {
      setMessages(collection);
    });

    // const listener = filteredObjects.addListener((collection, changes) => {
    //   // Handle changes here
    //   console.log('Collection changed:', collection);
    // });
    // return () => {
    //   // Clean up the listener when the component unmounts
    // };
  }, [chatRoomId, realm]);
  const messagesList = data?.pages.flat(1) ?? [];

  // const [isLoadingFromDB, setIsLoadingFromDB] = useState(false);
  // const database = useDatabase();
  const { mutate } = useUpdateLastReadTimeMutation();
  // const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  // const listRef = useRef<FlashList<ChatMessage> | null>(null);

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onClickAppAction = (action: string) => {
    switch (action) {
      case 'openReferral':
        bottomSheetRef.current?.present();
        break;
    }
  };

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
  // const listFooterComponent = () => {
  //   const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;

  //   return (
  //     <Show when={isFetching}>
  //       <View>
  //         <ActivityIndicator
  //           color={colors.vampireBlack}
  //           style={styles.spinnerWrapper}
  //         />
  //         <Show when={isLastMessageVisible}>
  //           <Message
  //             avatarUrl={avatarUrl}
  //             chatRoomId={chatRoomId}
  //             data={lastMessage!}
  //             isDeletedChatroom={chatroom?.isDeleted ?? false}
  //             otherUserName={otherUserName ?? ''}
  //             selfUserId={selfId}
  //             onClickAppAction={onClickAppAction}
  //             // eslint-disable-next-line @typescript-eslint/no-empty-function
  //             onRetry={async () => {}}
  //           />
  //         </Show>
  //       </View>
  //     </Show>
  //   );
  // };
  const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;
  const isDeleted =
    (chatroom?.isClosed || (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
    false;

  const listRef = useRef<FlatList>(null);

  const onRetry = async () => {
    console.log('retry');
  };

  const onPressReply = useCallback(
    (parentMessageId: string) => {
      if (parentMessageId != '') {
        const scrollIndex = messages.findIndex(
          (val) => val.type != 'dateStamp' && val.messageId == parentMessageId
        );
        if (scrollIndex != -1) {
          listRef.current?.scrollToIndex({
            index: scrollIndex,
            animated: true,
          });
        }
      }
    },
    [messages]
  );

  // const messageNotSentRef = useRef(false);
  const renderItem = useCallback(
    ({ item, index }: { item: DBMessage; index: number }) => {
      const pressReply = () => {
        onPressReply(parentMessageId);
      };

      const isDateStamp = item.type === 'dateStamp';
      const messagePayload = JSON.parse(item.chatMessage) as ChatMessage;
      const parentMessageId =
        messagePayload.type === 'mediaReply' ||
        messagePayload.type === 'textReply'
          ? messagePayload.reply.messageId
          : '';
      // Check if the current message is on a different day than the previous one
      const isNewDay =
        (index < messages.length &&
          !isDateStamp &&
          !getIsOnSameDay(
            item.createdAt,
            messages[index + 1]?.createdAt ?? 0
          )) ||
        item.type === 'matchCompatibility';

      if (isNewDay) {
        return (
          <>
            <Message
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              data={messagePayload}
              isDeletedChatroom={isDeleted}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
              onClickAppAction={onClickAppAction}
              onPressReply={pressReply}
              onRetry={onRetry}
            />
            <Message
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              isDeletedChatroom={isDeleted}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
              data={{
                type: 'dateStamp',
                time: item?.createdAt ?? 0,
              }}
              onClickAppAction={onClickAppAction}
              onPressReply={pressReply}
              onRetry={onRetry}
            />
          </>
        );
      }
      return (
        <Message
          avatarUrl={avatarUrl}
          chatRoomId={chatRoomId}
          data={messagePayload}
          isDeletedChatroom={isDeleted}
          otherUserName={otherUserName ?? ''}
          selfUserId={selfId}
          onClickAppAction={onClickAppAction}
          onPressReply={pressReply}
          // eslint-disable-next-line @typescript-eslint/no-empty-function
          onRetry={onRetry}
        />
      );
    },
    [
      messages,
      avatarUrl,
      chatRoomId,
      isDeleted,
      otherUserName,
      selfId,
      onPressReply,
    ]
  );
  const keyExtractor = (item) => {
    if (item.type === 'dateStamp') {
      return item.messageId;
    } else {
      if (item.messageId) {
        return item.messageId;
      } else {
        return item.createdAt.toString();
      }
    }
  };

  useEffect(() => {
    mutate({
      chatRoomId: chatRoomId,
      isCustomerSupport: false,
    });
  }, [chatRoomId, data, mutate]);

  // const processMessages = useCallback(
  //   async (messages: DBMessage[]) => {
  //     const idSet = new Set<string>();
  //     const parsedMessages: ChatMessage[] = [];

  //     let nextMessageTime = null;
  //     for (let index = 0; index < messages.length; index++) {
  //       const doc = messages[index];

  //       const currentMessageTime = doc.createdAt;
  //       const isOnSameDay = nextMessageTime
  //         ? getIsOnSameDay(nextMessageTime, currentMessageTime)
  //         : false;

  //       /**
  //        * This block appends an extra object representing day breaks in messages if the
  //        * current message was the first to be sent on a new day.
  //        *
  //        * If the current message is "humor match card", it is the first message in the
  //        * chatroom. The first exchanged message comes after this message. So, if a
  //        * message exists after humor match card, the date of first message also needs to
  //        * be displayed.
  //        *
  //        * The second check ensures that timestamp data is added only if current message
  //        * is not last in the chatroom and the current and next message are sent on
  //        * different days.
  //        */

  //       if (index !== 0 && !isOnSameDay && nextMessageTime) {
  //         parsedMessages.push({
  //           type: 'dateStamp',
  //           time: nextMessageTime ?? 0,
  //         });
  //       }
  //       nextMessageTime = currentMessageTime;
  //       const message = JSON.parse(doc.chatMessage) as ChatMessage;
  //       if (message.type != 'dateStamp') {
  //         if (
  //           message.sendStatus === 'sending' &&
  //           (Date.now() - message.createdAt) / 1000 > 15
  //         ) {
  //           messageNotSentRef.current = true;
  //           message.sendStatus = 'failed';
  //         }
  //       }

  //       if (index === 0) {
  //         if (
  //           message.type != 'dateStamp' &&
  //           lastReadTime > message.createdAt &&
  //           message.senderId === selfId &&
  //           !markedSeenRef.current &&
  //           (configData?.isReadReceiptFeatureEnabled ?? false)
  //         ) {
  //           message.showSeen = true;
  //           markedSeenRef.current = true;
  //         }
  //       } else if (index != 0) {
  //         if (
  //           message.type != 'dateStamp' &&
  //           message.senderId === selfId &&
  //           !markedSeenRef.current &&
  //           (configData?.isReadReceiptFeatureEnabled ?? false)
  //         ) {
  //           const time = message.createdAt;

  //           const hasNotReadNextMessage = lastReadTime > time;
  //           if (hasNotReadNextMessage) {
  //             message.showSeen = true;
  //             markedSeenRef.current = true;
  //           }
  //         }
  //       }
  //       if (message.type != 'dateStamp' && !idSet.has(message.messageId)) {
  //         idSet.add(message.messageId);
  //         parsedMessages.push(message);
  //       } else {
  //         console.log('deleting from db');
  //         if (message.type != 'dateStamp')
  //           await deleteMessageFromDB({
  //             database,
  //             messageId: message.messageId,
  //           });
  //       }
  //       if (doc.type === 'matchCompatibility' || doc.type == 'bffMatch') {
  //         parsedMessages.push({
  //           type: 'dateStamp',
  //           time: chatroom?.createdOn ?? 0,
  //         });
  //       }
  //     }
  //     markedSeenRef.current = false;

  //     // if (Platform.OS === 'android') {
  //     //   if (UIManager.setLayoutAnimationEnabledExperimental) {
  //     //     UIManager.setLayoutAnimationEnabledExperimental(true);
  //     //   }
  //     // }
  //     // if (parsedMessages.length > 0)
  //     //   listRef.current?.prepareForLayoutAnimationRender();
  //     // LayoutAnimation.configureNext({
  //     //   duration: 200,
  //     //   create: {
  //     //     type: LayoutAnimation.Types.easeInEaseOut,
  //     //     property: 'opacity',
  //     //   },
  //     // });

  //     setChatMessages(parsedMessages);
  //     setIsLoadingFromDB(false);
  //   },
  //   [
  //     lastReadTime,
  //     selfId,
  //     configData?.isReadReceiptFeatureEnabled,
  //     database,
  //     chatroom?.createdOn,
  //   ]
  // );

  // const isclosetobottom = ({
  //   layoutmeasurement,
  //   contentoffset,
  //   contentsize,
  // }) => {
  //   const paddingtobottom = 180; //distance from the bottom you want it to trigger.
  //   return (
  //     layoutmeasurement.height + contentoffset.y >=
  //     contentsize.height - paddingtobottom
  //   );
  // };
  /**
   * TODO: Evaluate estimated item size. Current value is from list with 2
   * messages
   */

  if (!messages) {
    return (
      <View
        style={{
          flex: 1,
        }}
      >
        <View
          style={{
            position: 'absolute',
            bottom: 20,
            left: '48%',
          }}
        >
          <ActivityIndicator
            color={colors.vampireBlack}
            style={styles.spinnerWrapper}
          />
        </View>
      </View>
    );
  }
  const isclosetobottom = ({
    layoutmeasurement,
    contentoffset,
    contentsize,
  }) => {
    const paddingtobottom = 180; //distance from the bottom you want it to trigger.

    return (
      layoutmeasurement.height + contentoffset.y >=
      contentsize.height - paddingtobottom
    );
  };

  return (
    <>
      <Show fallback={<View style={{ flex: 1 }} />} when={messages.length > 0}>
        <>
          <FlatList
            ref={listRef}
            inverted
            contentContainerStyle={styles.list}
            data={messages}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            maxToRenderPerBatch={30}
            renderItem={renderItem}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            onEndReachedThreshold={0.2}
            onScroll={(event) => {
              if (
                isclosetobottom({
                  contentoffset: event.nativeEvent.contentOffset,
                  contentsize: event.nativeEvent.contentSize,
                  layoutmeasurement: event.nativeEvent.layoutMeasurement,
                })
              ) {
                if (!isFetching && hasNextPage) {
                  fetchNextPage();
                }
              }
            }}
            onScrollToIndexFailed={(info) => {
              console.log(info);
              listRef.current?.scrollToOffset({
                offset: info.averageItemLength * info.index,
                animated: true,
              });
              setTimeout(() => {
                if (messages.length !== 0 && listRef !== null) {
                  listRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                }
              }, 100);
            }}
          />
          <Show when={isFetching}>
            <View
              style={{
                position: 'absolute',
                top: 20,
                left: '50%',
              }}
            >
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
                  onClickAppAction={() => {
                    console.log('on retry');
                  }}
                  onRetry={async () => {
                    console.log('on retry');
                  }}
                />
              </Show>
            </View>
          </Show>
        </>
      </Show>
      <InviteConnectionsBottomSheet
        ref={bottomSheetRef}
        showRewardCard
        onDismiss={() => {
          console.log('');
        }}
      />
    </>
  );
};

export default MessageList;
