import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomSheet,
  BottomSheetRef,
  DeliveredIcon,
  InfoIcon,
  ReadIcon,
  Show,
  StyledText,
} from '@components';
import { Message as ChatMessage, DBMessage } from '@types';
import { FlatList, View } from 'react-native';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  useAIChatRoomDetailsQuery,
  useAIMessageFeedbackMutation,
} from '@hooks';

import { AIMessageFeedbackBottomSheet } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/SelectedChatMessage/components';
import Message from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Message';
import { Props } from './types';
import { colors } from '@foundation';
import useAIChatMessagesQuery from '@hooks/chatData/useAIChatMessagesQuery/useAIChatMessagesQuery';
import { useRealm } from '@realm/react';

const MessageList = forwardRef<FlatList<ChatMessage> | null, Props>(
  (
    {
      chatRoomId,
      // lastMessage,
      otherUserName,
      botType,
      selfId,
      avatarUrl,
      conversationId,
      // lastReadTime,
      scrollToIndexOrOffset,
    },
    listRef
  ) => {
    const { fetchNextPage, isFetching, hasNextPage } = useAIChatMessagesQuery({
      chatRoomId,
      conversationId,
    });

    const feedbackMessageId = useRef('');

    const { mutateAsync } = useAIMessageFeedbackMutation({});

    const [messages, setMessages] = useState([] as DBMessage[]);
    const onClickAppAction = (action: string) => {
      console.log(action);
    };
    const onRetry = useCallback(async () => {
      console.log('retry');
    }, []);

    const feedbackBottomSheetRef = useRef<BottomSheetRef>(null);

    const onPressReply = useCallback(
      (parentMessageId: string) => {
        if (parentMessageId != '') {
          const scrollIndex = messages.findIndex(
            (val) => val.type != 'dateStamp' && val.messageId == parentMessageId
          );

          if (scrollIndex != -1) {
            setHighlightIndex(scrollIndex);
            scrollToIndexOrOffset({ index: scrollIndex });
          }
        }
      },
      [messages, scrollToIndexOrOffset]
    );
    const realm = useRealm();
    const { data: chatroom } = useAIChatRoomDetailsQuery({
      roomId: chatRoomId,
    });
    const isDeleted =
      (chatroom?.isClosed || (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
      false;
    const [highlightIndex, setHighlightIndex] = useState(-1);

    useEffect(() => {
      const messageObject = realm.objects('Message');
      const filteredObjects = messageObject
        .filtered('chatroomId == $0', chatRoomId)
        .sorted('createdAt', true);

      setMessages(
        filteredObjects.filter(
          (a) => JSON.parse(a.chatMessage).conversationId === conversationId
        ) as unknown as DBMessage[]
      );
      filteredObjects.addListener((collection) => {
        setMessages(
          collection.filter(
            (a) => JSON.parse(a.chatMessage).conversationId === conversationId
          ) as unknown as DBMessage[]
        );
      });
      return () => filteredObjects.removeAllListeners();
    }, [chatRoomId, conversationId, realm]);
    const renderItem = useCallback(
      ({ item, index }: { item: DBMessage; index: number }) => {
        const pressReply = () => {
          onPressReply(parentMessageId);
        };

        const jsonMessage = JSON.parse(item.chatMessage) as ChatMessage;
        const onPressFeedback = () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIChatScreen,
            eventName: 'Message Selected : Report Option',
            properties: {
              chatroom_id: chatRoomId,
              type_of_chat: botType,
            },
          });
          feedbackMessageId.current = jsonMessage.messageId;
          feedbackBottomSheetRef.current?.present();
        };
        const messageWrapperStyle = {
          width: '100%',
          backgroundColor:
            index === highlightIndex
              ? colors.common.black + convertBase100ToHex(16)
              : colors.common.transparent,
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
        const parentMessageId =
          jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply'
            ? jsonMessage.reply.messageId
            : '';
        const isDateStamp = item.type === 'dateStamp';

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

        // Check if the current message is on a different day than the previous one
        const isNewDay =
          (index < messages.length &&
            !isDateStamp &&
            !getIsOnSameDay(
              item.createdAt,
              messages[index + 1]?.createdAt ?? 0
            )) ||
          item.type === 'matchCompatibility';
        // if ('senderId' in jsonMessage) {
        //   if (index === 0) {
        //     if (
        //       lastReadTime > jsonMessage.createdAt &&
        //       jsonMessage.senderId === selfId &&
        //       !markedSeenRef.current &&
        //       !hasOtherUserSentMessage.current &&
        //       isReadReceiptEnabled
        //     ) {
        //       jsonMessage.showSeen = true;
        //       jsonMessage.seenAt = lastReadTime;
        //       markedSeenRef.current = true;
        //     }
        //   } else if (index != 0) {
        //     if (
        //       jsonMessage.senderId === selfId &&
        //       !markedSeenRef.current &&
        //       !hasOtherUserSentMessage.current
        //     ) {
        //       const time = jsonMessage.createdAt;

        //       const hasNotReadNextMessage = lastReadTime > time;
        //       if (hasNotReadNextMessage && isReadReceiptEnabled) {
        //         jsonMessage.showSeen = true;
        //         jsonMessage.seenAt = lastReadTime;
        //         markedSeenRef.current = true;
        //       }
        //     }
        //   }
        // }
        if (isNewDay) {
          return (
            <View style={messageWrapperStyle}>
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
                      color: colors.typography.onyx,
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
                      color: colors.typography.onyx,
                    }}
                  >
                    {'seenAt' in jsonMessage
                      ? categorizeTimeDifference(jsonMessage.seenAt)
                      : 0}
                  </StyledText>
                </View>
              </Show>
              <Message
                isAIBotChatroom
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
              <Show when={index === messages.length - 1}>
                <View
                  style={{
                    alignContent: 'center',
                    alignItems: 'center',
                    backgroundColor: colors.common.white,
                    padding: 8,
                    marginHorizontal: 20,
                    marginBottom: 8,
                    borderRadius: 12,
                    flexDirection: 'row',
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      transform: [{ scaleY: -1 }],
                    }}
                  >
                    <InfoIcon color={colors.common.black} />
                  </View>
                  <StyledText
                    variant="c1-m"
                    style={{
                      color: colors.typography.onyx,
                      flex: 1,
                    }}
                  >
                    Schmooze AI can make mistakes. Check important info
                  </StyledText>
                </View>
              </Show>
              <Message
                isAIBotChatroom
                avatarUrl={avatarUrl}
                chatRoomId={chatRoomId}
                data={jsonMessage}
                isDeletedChatroom={isDeleted}
                otherUserName={otherUserName ?? ''}
                selfUserId={selfId}
                onClickAppAction={onClickAppAction}
                onPressFeedback={onPressFeedback}
                onPressReply={pressReply}
                onRetry={onRetry}
              />
            </View>
          );
        }
        return (
          <View style={messageWrapperStyle}>
            <Message
              isAIBotChatroom
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              data={jsonMessage}
              isDeletedChatroom={isDeleted}
              otherUserName={otherUserName ?? ''}
              selfUserId={selfId}
              onClickAppAction={onClickAppAction}
              onPressFeedback={onPressFeedback}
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
                  top: 4,
                }}
              >
                <ReadIcon />
                <StyledText
                  variant="c1-m"
                  style={{
                    alignSelf: 'flex-end',
                    color: colors.typography.onyx,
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
                  top: 4,
                }}
              >
                <DeliveredIcon />
                <StyledText
                  variant="c1-m"
                  style={{
                    alignSelf: 'flex-end',
                    color: colors.typography.onyx,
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
        highlightIndex,
        selfId,
        messages,
        avatarUrl,
        chatRoomId,
        isDeleted,
        otherUserName,
        onRetry,
        onPressReply,
        botType,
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
      <Show fallback={<View style={{ flex: 1 }} />} when={messages.length > 0}>
        <>
          <FlatList
            ref={listRef}
            inverted
            data={messages}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            maxToRenderPerBatch={30}
            renderItem={renderItem}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 100,
              paddingTop: 12,
            }}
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
              scrollToIndexOrOffset({
                offset: info.averageItemLength * info.index,
              });
              setTimeout(() => {
                if (messages.length !== 0 && listRef !== null) {
                  scrollToIndexOrOffset({
                    index: info.index,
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
          <BottomSheet ref={feedbackBottomSheetRef}>
            <AIMessageFeedbackBottomSheet
              onClose={(feedback) => {
                feedbackBottomSheetRef.current?.dismiss();
                if (feedback.trim().length > 0)
                  mutateAsync({
                    chatroomId: chatRoomId,
                    feedbackText: feedback.trim(),
                    messageId: feedbackMessageId.current,
                  });
              }}
            />
          </BottomSheet>
        </>
      </Show>
    );
  }
);

export default MessageList;
