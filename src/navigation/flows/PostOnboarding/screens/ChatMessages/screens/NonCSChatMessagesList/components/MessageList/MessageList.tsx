import {
  ArrowIcon,
  BottomSheetRef,
  DeliveredIcon,
  ReadIcon,
  Show,
  StyledText,
} from '@components';
import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { Message as ChatMessage, DBMessageV2 } from '@types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { convertBase100ToHex } from '@utils';
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  Pressable,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { ReportProfileSheets } from '@navigation/flows/Common';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import React from 'react';
import Message from '../Message';
import styles from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MessageList = forwardRef<FlashList<DBMessageV2> | null, Props>(
  (
    {
      chatRoomId,
      lastMessage,
      otherUserName,
      selfId,
      avatarUrl,
      lastReadTime,
      isReadReceiptEnabled,
      scrollToIndexOrOffset,
      onReportProfile,
      openPickupLineSheet,
      usermatchType,
      showAiPickupline,
      rematchInfo,
      _aiHelperCallback,
      readReceiptOption,
      showReceiptNudgeOnLastMsg = false,
      showTimerHeader = false,
      hoursLeft = 0,
      isEmptyChat = false,
      otherUserId,
    },
    listRef
  ) => {
    const { data, fetchNextPage, isFetching, hasNextPage, isFetchingNextPage } =
      useChatMessagesQuery({
        chatRoomId,
      });
    const reportProfileRef = useRef<ReportSheetRef>(null);
    const [currMessageId, setCurrMessageId] = useState('');
    const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
      null
    );
    const prevMessagesLengthRef = useRef<number>(0);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const [appState, setAppState] = useState(AppState.currentState);
    const { mutate } = useUpdateLastReadTimeMutation();

    let messages = useMemo(() => {
      const flatMessages = data?.pages.flat() || [];

      if (!isReadReceiptEnabled || flatMessages.length === 0) {
        return flatMessages;
      }

      // Find the lastReadInfo message (sent by other user)
      const lastReadInfoMsg = flatMessages.find(
        (msg) =>
          msg.jsonMessage?.type === 'lastReadInfo' &&
          'senderId' in msg.jsonMessage &&
          msg.jsonMessage.senderId !== selfId
      );

      // Get the lastReadInfo timestamp (when other user last read messages)
      const lastReadTimestamp = lastReadInfoMsg?.jsonMessage
        ? 'createdAt' in lastReadInfoMsg.jsonMessage
          ? lastReadInfoMsg.jsonMessage.createdAt
          : null
        : null;

      // Find the most recent seen message and most recent delivered message
      let mostRecentSeenMessageId: string | null = null;
      let mostRecentDeliveredMessageId: string | null = null;

      // First pass: identify which messages should show indicators
      for (const msg of flatMessages) {
        const jsonMessage = msg.jsonMessage;
        if (!jsonMessage || !('senderId' in jsonMessage)) continue;
        if (jsonMessage.senderId !== selfId) continue;
        if ('isDeleted' in jsonMessage && jsonMessage.isDeleted) continue;

        const messageTimestamp =
          'createdAt' in jsonMessage ? jsonMessage.createdAt : null;
        if (!messageTimestamp) continue;

        if (lastReadTimestamp !== null) {
          // Check if message is seen (created before lastReadInfo)
          if (
            messageTimestamp <= lastReadTimestamp &&
            !mostRecentSeenMessageId
          ) {
            mostRecentSeenMessageId = msg.messageId;
          }
          // Check if message is delivered but not seen (created after lastReadInfo)
          else if (
            messageTimestamp > lastReadTimestamp &&
            !mostRecentDeliveredMessageId
          ) {
            mostRecentDeliveredMessageId = msg.messageId;
          }
        } else {
          // No lastReadInfo, so find most recent delivered message
          if (!mostRecentDeliveredMessageId) {
            mostRecentDeliveredMessageId = msg.messageId;
          }
        }
      }
      const lastMsg = flatMessages.find(
        (msg) => msg.type !== 'lastReadInfo' && msg.type !== 'dateStamp'
      );
      const isLastMessageFromSelf =
        lastMsg?.jsonMessage &&
        'senderId' in lastMsg.jsonMessage &&
        Number(
          (lastMsg.jsonMessage as unknown as Record<string, unknown>).senderId
        ) === selfId;
      // Second pass: inject showSeen and showDelivered flags
      return flatMessages.map((msg) => {
        const jsonMessage = msg.jsonMessage;
        if (!jsonMessage || !('senderId' in jsonMessage)) {
          return msg;
        }

        // Only process messages sent by self
        if (jsonMessage.senderId !== selfId) {
          return msg;
        }

        // Skip if message is deleted
        if ('isDeleted' in jsonMessage && jsonMessage.isDeleted) {
          return msg;
        }
        if (!isLastMessageFromSelf) {
          // Only create new object if values need to change
          const needsUpdate =
            jsonMessage.showSeen !== false ||
            jsonMessage.showDelivered !== false;

          if (!needsUpdate) {
            return msg;
          }

          // Clone the message to avoid mutating cached data
          const updatedJsonMessage = { ...jsonMessage };
          updatedJsonMessage.showSeen = false;
          updatedJsonMessage.showDelivered = false;
          return {
            ...msg,
            jsonMessage: updatedJsonMessage,
          };
        }

        // Only show indicators on the identified messages
        if (msg.messageId === mostRecentSeenMessageId) {
          // Only create new object if values need to change
          const needsUpdate =
            jsonMessage.showSeen !== true ||
            jsonMessage.showDelivered !== false ||
            (lastReadTimestamp !== null &&
              jsonMessage.seenAt !== lastReadTimestamp);

          if (!needsUpdate) {
            return msg;
          }

          // Clone the message to avoid mutating cached data
          const updatedJsonMessage = { ...jsonMessage };
          updatedJsonMessage.showSeen = true;
          updatedJsonMessage.showDelivered = false;
          if (lastReadTimestamp !== null) {
            updatedJsonMessage.seenAt = lastReadTimestamp;
          }
          return {
            ...msg,
            jsonMessage: updatedJsonMessage,
          };
        } else if (msg.messageId === mostRecentDeliveredMessageId) {
          // Only create new object if values need to change
          const needsUpdate =
            jsonMessage.showSeen !== false ||
            jsonMessage.showDelivered !== true;

          if (!needsUpdate) {
            return msg;
          }

          // Clone the message to avoid mutating cached data
          const updatedJsonMessage = { ...jsonMessage };
          updatedJsonMessage.showSeen = false;
          updatedJsonMessage.showDelivered = true;
          return {
            ...msg,
            jsonMessage: updatedJsonMessage,
          };
        } else {
          // Only create new object if values need to change
          const needsUpdate =
            jsonMessage.showSeen !== false ||
            jsonMessage.showDelivered !== false;

          if (!needsUpdate) {
            return msg;
          }

          // Clone the message to avoid mutating cached data
          const updatedJsonMessage = { ...jsonMessage };
          updatedJsonMessage.showSeen = false;
          updatedJsonMessage.showDelivered = false;
          return {
            ...msg,
            jsonMessage: updatedJsonMessage,
          };
        }
      });
    }, [data?.pages, isReadReceiptEnabled, selfId]);
    messages = useMemo(() => {
      const isSameDay = (t1?: number, t2?: number): boolean => {
        if (!t1 || !t2) return false;
        return new Date(t1).toDateString() === new Date(t2).toDateString();
      };

      return messages.map((msg, index) => {
        if (msg.type === 'lastReadInfo') return msg;

        // Find the next chronologically older message that is actually displayed
        let nextDisplayedIndex = index + 1;
        while (
          nextDisplayedIndex < messages.length &&
          messages[nextDisplayedIndex].type === 'lastReadInfo'
        ) {
          nextDisplayedIndex++;
        }

        const isNewDayMessage =
          nextDisplayedIndex === messages.length ||
          !isSameDay(msg.createdAt, messages[nextDisplayedIndex].createdAt);

        if (isNewDayMessage !== msg.isNewDay) {
          return {
            ...msg,
            isNewDay: isNewDayMessage,
          };
        }
        return msg;
      });
    }, [messages]);

    const prevFirstMessageIdRef = useRef<string | undefined>(
      messages[0]?.messageId
    );

    useEffect(() => {
      if (appState === 'active') {
        if (seenMutationtimeout.current) {
          clearTimeout(seenMutationtimeout.current);
        }
        seenMutationtimeout.current = setTimeout(() => {
          mutate({
            chatRoomId: chatRoomId,
            isCustomerSupport: false,
          });
        }, 500);
      }
    }, [appState, chatRoomId, mutate]);
    const bottomSheetRef = useRef<BottomSheetRef>(null);

    const onClickAppAction = useCallback((action: string) => {
      switch (action) {
        case 'openReferral':
          bottomSheetRef.current?.present();
          break;
      }
    }, []);

    const { data: chatroom } = useChatRoomDetailsQuery({
      roomId: chatRoomId,
    });

    const openReportSheets = useCallback((messageId: string) => {
      setCurrMessageId(messageId);
      reportProfileRef.current?.setL1ReasonFromTitle(
        'Why are you reporting this message?'
      );
    }, []);

    const isLastMessageVisible = messages.length === 0 && !!lastMessage;
    const isDeleted =
      (chatroom?.isClosed || (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
      false;

    const messageKey = messages?.[0] ? `${messages[0].messageId}` : null;
    const lastMyMessageId = useMemo(() => {
      if (!showReceiptNudgeOnLastMsg || !messageKey) return null;
      const lastMsg = messages.find((msg) => msg.type !== 'lastReadInfo');
      // Cast to any to access senderId which might not exist on all Message types (e.g. DateStamp)
      return lastMsg?.jsonMessage?.senderId === selfId
        ? lastMsg.messageId ?? null
        : null;
    }, [messageKey, messages, selfId, showReceiptNudgeOnLastMsg]);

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
    useEffect(() => {
      const currentFirstMessageId = messages[0]?.messageId;
      if (prevMessagesLengthRef.current !== messages.length) {
        mutate({
          chatRoomId: chatRoomId,
          isCustomerSupport: false,
        });

        const isNewMessage =
          currentFirstMessageId !== prevFirstMessageIdRef.current;

        if (isNewMessage) {
          scrollToIndexOrOffset({ offset: 0 });
        }

        prevMessagesLengthRef.current = messages.length;
        prevFirstMessageIdRef.current = currentFirstMessageId;
      }
    }, [messages, mutate, chatRoomId, scrollToIndexOrOffset]);
    const renderItem = useCallback(
      ({ item, index }: { item: DBMessageV2; index: number }) => {
        if (item.type === 'lastReadInfo') return null;
        return (
          <View style={{ transform: [{ scaleY: -1 }] }}>
            <MessageItem
              _aiHelperCallback={_aiHelperCallback}
              avatarUrl={avatarUrl}
              chatRoomId={chatRoomId}
              hoursLeft={hoursLeft}
              isDeleted={isDeleted}
              isEmptyChat={isEmptyChat}
              isHighlighted={index === highlightIndex}
              isMyLastMsg={item.messageId === lastMyMessageId}
              isReadReceiptEnabled={isReadReceiptEnabled}
              item={item}
              lastReadTime={lastReadTime}
              openPickupLineSheet={openPickupLineSheet}
              openReportSheets={openReportSheets}
              otherUserId={otherUserId}
              otherUserName={otherUserName}
              readReceiptOption={readReceiptOption}
              rematchInfo={rematchInfo}
              scrollToIndexOrOffset={scrollToIndexOrOffset}
              selfId={selfId}
              showAiPickupline={showAiPickupline}
              showReceiptNudgeOnLastMsg={showReceiptNudgeOnLastMsg}
              showTimerHeader={showTimerHeader}
              usermatchType={usermatchType}
              onClickAppAction={onClickAppAction}
              onPressReply={onPressReply}
            />
          </View>
        );
      },
      [
        _aiHelperCallback,
        avatarUrl,
        chatRoomId,
        highlightIndex,
        hoursLeft,
        isDeleted,
        isEmptyChat,
        isReadReceiptEnabled,
        lastMyMessageId,
        lastReadTime,
        onClickAppAction,
        onPressReply,
        openPickupLineSheet,
        openReportSheets,
        otherUserName,
        readReceiptOption,
        rematchInfo,
        scrollToIndexOrOffset,
        selfId,
        showAiPickupline,
        showReceiptNudgeOnLastMsg,
        showTimerHeader,
        usermatchType,
        otherUserId,
      ]
    );
    const keyExtractor = useCallback((item) => {
      if (!item) return '';
      return (
        item.messageId +
        (item.updatedAt?.toString() || '') +
        (item.createdAt?.toString() || '')
      );
    }, []);

    const reportProfile = useCallback(
      (data: ReportFnProps) => {
        const message = messages.find((msg) => msg.messageId === currMessageId);
        if (!message || !currMessageId) return;
        const jsonMessage = message.jsonMessage;
        if (onReportProfile && jsonMessage) {
          let content: string = '';
          switch (jsonMessage.type) {
            case 'text':
            case 'textReply':
              content = jsonMessage.content;
              break;
            case 'clickableLink':
              content = jsonMessage.meta.linkText;
              break;
            case 'media':
            case 'mediaReply':
              content = jsonMessage.content[0].url;
              break;
            case 'matchUserAction':
              content =
                jsonMessage.meta.matchUserActions.compliments[0].message;
              break;
            default:
              break;
          }
          onReportProfile(data, {
            message_text: content ?? '',
            messageId: message.messageId,
          });
        }
      },
      [currMessageId, messages, onReportProfile]
    );

    const _onEndReached = useCallback(() => {
      if (!isFetching && hasNextPage) {
        fetchNextPage();
      }
    }, [fetchNextPage, hasNextPage, isFetching]);

    const _onViewableItemsChanged = useCallback(
      ({ viewableItems }) => {
        if (viewableItems.map((i) => i.index).includes(highlightIndex)) {
          setTimeout(() => {
            setHighlightIndex(-1);
          }, 500);
        }
      },
      [highlightIndex]
    );
    useEffect(() => {
      const handleAppStateChange = (nextAppState: AppStateStatus) => {
        setAppState(nextAppState);
      };
      const listener = AppState.addEventListener(
        'change',
        handleAppStateChange
      );
      return () => listener.remove();
    }, []);

    const isFlashListScrolled = useRef<boolean>(false);
    useEffect(() => {
      if (messages?.length && !isFlashListScrolled.current) {
        if (listRef && typeof listRef !== 'function' && listRef.current) {
          listRef.current.scrollToOffset({ offset: 100, animated: true });
          setTimeout(() => {
            if (listRef && typeof listRef !== 'function' && listRef.current) {
              listRef.current.scrollToOffset({ offset: 0, animated: true });
            }
          }, 50);
          isFlashListScrolled.current = true;
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messages]);
    const renderStartTime = useRef(Date.now());
    const initialRenderDone = useRef<boolean>(false);
    return (
      <>
        <Show
          fallback={<View style={{ flex: 1 }} />}
          when={messages.length > 0}
        >
          <>
            <FlashList
              ref={listRef}
              contentContainerStyle={styles.list}
              data={messages}
              keyExtractor={keyExtractor}
              keyboardShouldPersistTaps="handled"
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1, transform: [{ scaleY: -1 }] }}
              onEndReached={_onEndReached}
              onEndReachedThreshold={0.5}
              onViewableItemsChanged={_onViewableItemsChanged}
              onLayout={() => {
                if (messages?.length && !initialRenderDone.current) {
                  const renderTime = Date.now() - renderStartTime.current;
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.Chatroom,
                    eventName: 'Chatroom Open to Render Complete',
                    properties: {
                      chatRoomId,
                      renderTime,
                    },
                  });
                  initialRenderDone.current = true;
                }
              }}
            />
            <Show when={isFetchingNextPage}>
              <View
                style={{
                  position: 'absolute',
                  top: 20,
                  left: '50%',
                }}
              >
                <ActivityIndicator
                  color={colors.typography.vampireBlack}
                  style={styles.spinnerWrapper}
                />
                <Show when={isLastMessageVisible}>
                  <Message
                    avatarUrl={avatarUrl}
                    chatRoomId={chatRoomId}
                    data={lastMessage!}
                    hoursLeft={hoursLeft}
                    isDeletedChatroom={isDeleted ?? false}
                    isEmptyChat={isEmptyChat}
                    otherUserId={otherUserId}
                    otherUserName={otherUserName ?? ''}
                    readReceiptOption={readReceiptOption}
                    rematchInfo={rematchInfo}
                    selfUserId={selfId}
                    showTimerHeader={showTimerHeader}
                    usermatchType={usermatchType}
                    onPressReply={() => onPressReply('')}
                    onReportProfile={openReportSheets}
                  />
                </Show>
              </View>
            </Show>
          </>
        </Show>
        <InviteConnectionsBottomSheet
          ref={bottomSheetRef}
          showRewardCard
          source="Chats"
        />
        <ReportProfileSheets
          ref={reportProfileRef}
          flow="message"
          reportProfile={reportProfile}
        />
      </>
    );
  }
);

export default MessageList;

type MessageItemProps = Props & {
  item: DBMessageV2;
  onPressReply: (parentMessageId: string) => void;
  isDeleted: boolean;
  onClickAppAction: (action: string) => void;
  openReportSheets: (messageId: string) => void;
  isMyLastMsg: boolean;
  isHighlighted: boolean;
};

const MessageItem = React.memo(
  ({
    item,
    selfId,
    _aiHelperCallback,
    avatarUrl,
    chatRoomId,
    otherUserName,
    readReceiptOption,
    rematchInfo,
    usermatchType,
    isReadReceiptEnabled,
    onPressReply,
    isDeleted,
    onClickAppAction,
    openReportSheets,
    showReceiptNudgeOnLastMsg,
    showTimerHeader = false,
    isEmptyChat,
    hoursLeft = 0,
    otherUserId,
    isMyLastMsg,
    isHighlighted,
  }: MessageItemProps) => {
    // Clone the message to avoid mutating the cached object
    const jsonMessage = useMemo(
      () => ({ ...item.jsonMessage } as ChatMessage),
      [item.jsonMessage]
    );

    const parentMessageId =
      'type' in jsonMessage &&
      (jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply')
        ? jsonMessage?.reply?.messageId
        : '';

    const messageWrapperStyle = {
      width: '100%',
      backgroundColor: isHighlighted
        ? colors.common.black + convertBase100ToHex(16)
        : colors.common.transparent,
      paddingLeft: ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(jsonMessage.type)
        ? (jsonMessage as unknown as Record<string, unknown>).senderId != selfId
          ? 12
          : 0
        : 0,
      paddingRight: ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(jsonMessage.type)
        ? (jsonMessage as unknown as Record<string, unknown>).senderId ===
          selfId
          ? 12
          : 0
        : 0,
      gap: 12,
      marginTop: 12,
    };

    const pressReply = useCallback(() => {
      onPressReply(parentMessageId);
    }, [onPressReply, parentMessageId]);

    const categorizeTimeDifference = useCallback((timestamp) => {
      const now = Date.now();
      const differenceInSeconds = Math.floor((now - timestamp) / 1000);
      const diffMinutes = Math.floor(differenceInSeconds / 60);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);
      const diffMonths = Math.floor(diffDays / 30.44);
      const diffYears = Math.floor(diffDays / 365.25);

      if (differenceInSeconds < 60) {
        return 'Seen now';
      } else if (differenceInSeconds < 3600) {
        return `Seen ${diffMinutes}m ago`;
      } else if (differenceInSeconds < 86400) {
        return `Seen ${diffHours} ${diffHours > 1 ? `hrs` : 'hr'} ago`;
      } else if (differenceInSeconds < 2592000) {
        return `Seen ${diffDays} ${diffDays > 1 ? `days` : 'day'} ago`;
      } else if (differenceInSeconds < 31536000) {
        return `Seen ${diffMonths} ${diffMonths > 1 ? 'months' : 'month'} ago`;
      } else {
        return `Seen ${diffYears} ${diffYears > 1 ? 'years' : 'year'} ago`;
      }
    }, []);

    const readReceiptNudgeView = useMemo(() => {
      if (!showReceiptNudgeOnLastMsg) return undefined;
      return (
        <Pressable
          style={styles.readReceiptNudgeView}
          onPress={() => readReceiptOption?.onPress('msg')}
        >
          <FastImage
            source={require('@images/common/read-receipt-icon.webp')}
            style={styles.readReceiptIcon}
          />
          <StyledText
            variant="c1-m"
            style={{
              color: readReceiptOption?.isPurchased
                ? colors.primary.yaleBlue
                : colors.typography.blueDisabled_2,
            }}
          >
            {readReceiptOption?.belowMsgTitle ?? ''}
          </StyledText>
          <ArrowIcon
            size={10}
            color={
              readReceiptOption?.isPurchased
                ? colors.primary.yaleBlue
                : colors.typography.blueDisabled_2
            }
          />
        </Pressable>
      );
    }, [readReceiptOption, showReceiptNudgeOnLastMsg]);

    // Determine if message is from self
    const isMyMessage = useMemo(
      () => 'senderId' in jsonMessage && jsonMessage.senderId === selfId,
      [jsonMessage, selfId]
    );

    // Determine if message is deleted
    const isMessageDeleted = useMemo(
      () => 'isDeleted' in jsonMessage && jsonMessage.isDeleted,
      [jsonMessage]
    );

    // Determine if we should show "seen" status
    // Seen takes precedence over delivered
    const shouldShowSeen = useMemo(() => {
      if (!isReadReceiptEnabled || !isMyMessage || isMessageDeleted) {
        return false;
      }
      return (
        'showSeen' in jsonMessage &&
        jsonMessage.showSeen === true &&
        jsonMessage.sendStatus === 'sent'
      );
    }, [isReadReceiptEnabled, isMyMessage, isMessageDeleted, jsonMessage]);

    // Determine if we should show "delivered" status
    // Only show if "seen" is not being shown
    const shouldShowDelivered = useMemo(() => {
      if (
        !isReadReceiptEnabled ||
        !isMyMessage ||
        isMessageDeleted ||
        shouldShowSeen
      ) {
        return false;
      }
      const result =
        'showDelivered' in jsonMessage &&
        jsonMessage.showDelivered === true &&
        jsonMessage.sendStatus === 'sent';

      if (
        'showDelivered' in jsonMessage &&
        jsonMessage.showDelivered === true
      ) {
        console.log('>>Delivered check:', {
          messageId: item.messageId,
          showDelivered: jsonMessage.showDelivered,
          sendStatus: jsonMessage.sendStatus,
          result,
        });
      }

      return result;
    }, [
      isReadReceiptEnabled,
      isMyMessage,
      isMessageDeleted,
      shouldShowSeen,
      jsonMessage,
      item.messageId,
    ]);

    // Determine if we should show lastReadInfo "seen" indicator
    const shouldShowLastReadInfo = useMemo(() => {
      if (!isReadReceiptEnabled) return false;
      return (
        jsonMessage.type === 'lastReadInfo' &&
        'senderId' in jsonMessage &&
        jsonMessage.senderId !== selfId
      );
    }, [isReadReceiptEnabled, jsonMessage, selfId]);

    if (item.isNewDay) {
      const messageContent = (
        <View style={messageWrapperStyle}>
          <Message
            enableNewLongPressUi
            _aiHelperCallback={_aiHelperCallback}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            hoursLeft={hoursLeft}
            isDeletedChatroom={isDeleted}
            isEmptyChat={isEmptyChat}
            otherUserId={otherUserId}
            otherUserName={otherUserName ?? ''}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
            selfUserId={selfId}
            showTimerHeader={showTimerHeader}
            usermatchType={usermatchType}
            data={{
              type: 'dateStamp',
              time: item?.createdAt ?? 0,
            }}
            onClickAppAction={onClickAppAction}
            onPressReply={pressReply}
            onReportProfile={openReportSheets}
          />
          <Message
            enableNewLongPressUi
            _aiHelperCallback={_aiHelperCallback}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            data={jsonMessage}
            hoursLeft={hoursLeft}
            isDeletedChatroom={isDeleted}
            isEmptyChat={isEmptyChat}
            otherUserId={otherUserId}
            otherUserName={otherUserName ?? ''}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
            selfUserId={selfId}
            showTimerHeader={showTimerHeader}
            usermatchType={usermatchType}
            onClickAppAction={onClickAppAction}
            onPressReply={pressReply}
            onReportProfile={openReportSheets}
          />
          <Show when={shouldShowSeen}>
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
                  : 'Seen now'}
              </StyledText>
            </View>
          </Show>
          <Show when={shouldShowDelivered}>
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
              isMyLastMsg && 'senderId' in jsonMessage
                ? jsonMessage.senderId === selfId
                : null
            }
          >
            {readReceiptNudgeView}
          </Show>
        </View>
      );
      return messageContent;
    }

    const messageContent = (
      <View style={messageWrapperStyle}>
        <Message
          enableNewLongPressUi
          _aiHelperCallback={_aiHelperCallback}
          avatarUrl={avatarUrl}
          chatRoomId={chatRoomId}
          data={jsonMessage}
          hoursLeft={hoursLeft}
          isDeletedChatroom={isDeleted}
          isEmptyChat={isEmptyChat}
          otherUserId={otherUserId}
          otherUserName={otherUserName ?? ''}
          readReceiptOption={readReceiptOption}
          rematchInfo={rematchInfo}
          selfUserId={selfId}
          showTimerHeader={showTimerHeader}
          usermatchType={usermatchType}
          onClickAppAction={onClickAppAction}
          onPressReply={pressReply}
          onReportProfile={openReportSheets}
        />
        <Show when={shouldShowLastReadInfo}>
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
              {'createdAt' in jsonMessage
                ? categorizeTimeDifference(jsonMessage.createdAt)
                : 'Seen now'}
            </StyledText>
          </View>
        </Show>
        <Show when={shouldShowSeen}>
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
                : 'Seen now'}
            </StyledText>
          </View>
        </Show>
        <Show when={shouldShowDelivered}>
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
            isMyLastMsg && 'senderId' in jsonMessage
              ? jsonMessage.senderId === selfId
              : null
          }
        >
          {readReceiptNudgeView}
        </Show>
      </View>
    );
    return messageContent;
  },
  (prevProps, nextProps) => {
    const isEqual =
      prevProps.item === nextProps.item &&
      prevProps.item.updatedAt === nextProps.item.updatedAt &&
      prevProps.isReadReceiptEnabled === nextProps.isReadReceiptEnabled;
    return isEqual;
  }
);

MessageItem.displayName = 'MessageItem';
