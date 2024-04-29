import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  FlatList,
  View,
} from 'react-native';

import {
  BottomSheetRef,
  DeliveredIcon,
  ReadIcon,
  Show,
  StyledText,
} from '@components';
import Message from '../Message';

import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';

import { useUpdateLastReadTimeMutation } from '@hooks';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { useRealm } from '@realm/react';
import { DBMessage, Message as ChatMessage } from '@types';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserName,
  selfId,
  avatarUrl,
  lastReadTime,
  isReadReceiptEnabled,
}: Props) => {
  const { data, fetchNextPage, isFetching, hasNextPage } = useChatMessagesQuery(
    {
      chatRoomId,
      mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
    }
  );

  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [appState, setAppState] = useState(AppState.currentState);
  const { mutate } = useUpdateLastReadTimeMutation();

  const realm = useRealm();

  const markedSeenRef = useRef(false);
  const hasOtherUserSentMessage = useRef(false);
  const hasMarkedDelivered = useRef(false);

  const [messages, setMessages] = useState([] as DBMessage[]);

  useEffect(() => {
    const messageObject = realm.objects('Message');
    const filteredObjects = messageObject
      .filtered('chatroomId == $0', chatRoomId)
      .sorted('createdAt', true);
    markedSeenRef.current = false;
    hasOtherUserSentMessage.current = false;
    if (appState === 'active')
      mutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: false,
      });
    setMessages(filteredObjects as unknown as DBMessage[]);
    filteredObjects.addListener((collection) => {
      markedSeenRef.current = false;
      hasOtherUserSentMessage.current = false;
      setMessages(collection as unknown as DBMessage[]);
      if (appState === 'active')
        mutate({
          chatRoomId: chatRoomId,
          isCustomerSupport: false,
        });
    });
  }, [appState, chatRoomId, mutate, realm]);
  const messagesList = data?.pages.flat(1) ?? [];

  const listRef = useRef<FlatList<ChatMessage> | null>(null);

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
          setHighlightIndex(scrollIndex);
          listRef.current?.scrollToIndex({
            index: scrollIndex,
            animated: true,
          });
        }
      }
    },
    [messages]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: DBMessage; index: number }) => {
      const isDateStamp = item.type === 'dateStamp';
      const jsonMessage = JSON.parse(item.chatMessage) as ChatMessage;
      if (index === 0) {
        markedSeenRef.current = false;
        hasOtherUserSentMessage.current = false;
        hasMarkedDelivered.current = false;
      }
      const pressReply = () => {
        onPressReply(parentMessageId);
      };

      const parentMessageId =
        jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply'
          ? jsonMessage.reply.messageId
          : '';

      if ('senderId' in jsonMessage && 'createdAt' in jsonMessage) {
        if (
          jsonMessage.createdAt > lastReadTime &&
          jsonMessage.senderId === selfId &&
          !hasMarkedDelivered.current &&
          isReadReceiptEnabled
        ) {
          jsonMessage.showDelivered = true;
          hasMarkedDelivered.current = true;
        }

        if (jsonMessage.senderId !== selfId) {
          hasOtherUserSentMessage.current = true;
        }
      }
      const categorizeTimeDifference = (timestamp) => {
        const now = Date.now(); // Current time in milliseconds
        const differenceInSeconds = Math.floor((now - timestamp) / 1000); // Convert timestamp to milliseconds and calculate difference in seconds
        const diffMinutes = Math.floor(differenceInSeconds / 60);
        const diffHours = Math.floor(diffMinutes / 60);
        const diffDays = Math.floor(diffHours / 24);
        const diffMonths = Math.floor(diffDays / 30.44);
        const diffYears = Math.floor(diffDays / 365.25);
        if (differenceInSeconds < 60) {
          return 'Seen now';
        } else if (differenceInSeconds < 3600) {
          // 60 minutes
          return `Seen ${diffMinutes}m ago`;
        } else if (differenceInSeconds < 86400) {
          // 24 hours
          return `Seen ${diffHours} ${diffHours > 1 ? `hrs` : 'hr'} ago`;
        } else if (differenceInSeconds < 2592000) {
          // 30 days
          return `Seen ${diffDays} ${diffDays > 1 ? `days` : 'day'} ago`;
        } else if (differenceInSeconds < 31536000) {
          // 12 months
          return `Seen ${diffMonths} ${
            diffMonths > 1 ? 'months' : 'month'
          } ago`;
        } else {
          return `Seen ${diffYears} ${diffYears > 1 ? 'years' : 'year'} ago`;
        }
      };

      const messageWrapperStyle = {
        width: '100%',
        backgroundColor:
          index === highlightIndex
            ? colors.black + convertBase100ToHex(16)
            : colors.transparent,
        paddingLeft: ![
          'askAQuestion',
          'matchCompatibility',
          'dateStamp',
          'bffMatch',
        ].includes(jsonMessage.type)
          ? jsonMessage.senderId != selfId
            ? 12
            : 0
          : 0,
        paddingRight: ![
          'askAQuestion',
          'matchCompatibility',
          'dateStamp',
          'bffMatch',
        ].includes(jsonMessage.type)
          ? jsonMessage.senderId === selfId
            ? 12
            : 0
          : 0,
        gap: 8,
        marginTop: 12,
      };
      // Check if the current message is on a different day than the previous one
      const isNewDay =
        (index < messages.length &&
          !isDateStamp &&
          !getIsOnSameDay(
            item.createdAt,
            messages[index + 1]?.createdAt ?? 0
          )) ||
        item.type === 'matchCompatibility';
      if ('senderId' in jsonMessage) {
        if (index === 0) {
          if (
            lastReadTime > jsonMessage.createdAt &&
            jsonMessage.senderId === selfId &&
            !markedSeenRef.current &&
            !hasOtherUserSentMessage.current &&
            isReadReceiptEnabled
          ) {
            jsonMessage.showSeen = true;
            jsonMessage.seenAt = lastReadTime;
            markedSeenRef.current = true;
          }
        } else if (index != 0) {
          if (
            jsonMessage.senderId === selfId &&
            !markedSeenRef.current &&
            !hasOtherUserSentMessage.current
          ) {
            const time = jsonMessage.createdAt;

            const hasNotReadNextMessage = lastReadTime > time;
            if (hasNotReadNextMessage && isReadReceiptEnabled) {
              jsonMessage.showSeen = true;
              jsonMessage.seenAt = lastReadTime;
              markedSeenRef.current = true;
            }
          }
        }
      }
      if (isNewDay) {
        return (
          <View style={messageWrapperStyle}>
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
            <Message
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              data={jsonMessage}
              isDeletedChatroom={isDeleted}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
              onClickAppAction={onClickAppAction}
              onPressReply={pressReply}
              onRetry={onRetry}
            />

            <Show
              when={
                'showDelivered' in jsonMessage &&
                (jsonMessage.showDelivered ?? false)
                  ? jsonMessage.sendStatus === 'sent'
                  : false
              }
            >
              <View
                style={{
                  gap: 4,
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  top: -4,
                }}
              >
                <DeliveredIcon />
                <StyledText
                  variant="c1-m"
                  style={{
                    alignSelf: 'flex-end',
                    color: colors.onyxBlue,
                  }}
                >
                  Delivered
                </StyledText>
              </View>
            </Show>
            <Show
              when={
                'showSeen' in jsonMessage && (jsonMessage.showSeen ?? false)
                  ? jsonMessage.sendStatus === 'sent'
                  : false
              }
            >
              <View
                style={{
                  gap: 4,
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  top: -4,
                }}
              >
                <ReadIcon />
                <StyledText
                  variant="c1-m"
                  style={{
                    alignSelf: 'flex-end',
                    color: colors.onyxBlue,
                  }}
                >
                  {'seenAt' in jsonMessage
                    ? categorizeTimeDifference(jsonMessage.seenAt)
                    : 0}
                </StyledText>
              </View>
            </Show>
          </View>
        );
      }
      return (
        <View style={messageWrapperStyle}>
          <Message
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            data={jsonMessage}
            isDeletedChatroom={isDeleted}
            otherUserName={otherUserName ?? ''}
            selfUserId={selfId}
            onClickAppAction={onClickAppAction}
            onPressReply={pressReply}
            onRetry={onRetry}
          />
          <Show
            when={
              'showSeen' in jsonMessage && (jsonMessage.showSeen ?? false)
                ? jsonMessage.sendStatus === 'sent'
                : false
            }
          >
            <View
              style={{
                gap: 4,
                flexDirection: 'row',
                justifyContent: 'flex-end',
              }}
            >
              <ReadIcon />
              <StyledText
                variant="c1-m"
                style={{
                  alignSelf: 'flex-end',
                  color: colors.onyxBlue,
                }}
              >
                {'seenAt' in jsonMessage
                  ? categorizeTimeDifference(jsonMessage.seenAt)
                  : 0}
              </StyledText>
            </View>
          </Show>
          <Show
            when={
              'showDelivered' in jsonMessage &&
              (jsonMessage.showDelivered ?? false)
                ? jsonMessage.sendStatus === 'sent'
                : false
            }
          >
            <View
              style={{
                gap: 4,
                flexDirection: 'row',
                justifyContent: 'flex-end',
              }}
            >
              <DeliveredIcon />
              <StyledText
                variant="c1-m"
                style={{
                  alignSelf: 'flex-end',
                  color: colors.onyxBlue,
                }}
              >
                Delivered
              </StyledText>
            </View>
          </Show>
        </View>
      );
    },
    [
      messages,
      highlightIndex,
      selfId,
      avatarUrl,
      chatRoomId,
      isDeleted,
      otherUserName,
      onPressReply,
      lastReadTime,
      isReadReceiptEnabled,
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
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      setAppState(nextAppState);
    };
    const listener = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      listener.remove();
    };
  }, []);

  useEffect(() => {
    if (appState === 'active')
      mutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: false,
      });
  }, [appState, chatRoomId, data, mutate]);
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
            onViewableItemsChanged={({ viewableItems }) => {
              if (viewableItems.map((i) => i.index).includes(highlightIndex)) {
                setTimeout(() => {
                  setHighlightIndex(-1);
                }, 500);
              }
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
                  onPressReply={() => {}}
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
      <InviteConnectionsBottomSheet ref={bottomSheetRef} showRewardCard />
    </>
  );
};

export default MessageList;
