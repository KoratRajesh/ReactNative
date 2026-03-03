import {
  ArrowIcon,
  BottomSheetRef,
  DeliveredIcon,
  ReadIcon,
  Show,
  StyledText,
} from '@components';
import {
  useChatMessagesQuery,
  useChatRoomDetailsQuery,
  useUpdateLastReadTimeMutation,
} from '@hooks';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { Message as ChatMessage, DBMessageV2 } from '@types';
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
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import { LegendList, LegendListRef } from '@legendapp/list';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import useRoomMessageSubscription from '@hooks/chatData/useChatMessagesQuery/useRoomMessageSubscription';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReportProfileSheets } from '@navigation/flows/Common';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import React from 'react';
import Message from '../Message';
import styles from './styles';
import type { Props } from './types';

const MessageList = forwardRef<LegendListRef | null, Props>(
  (
    {
      chatRoomId,
      lastMessage,
      otherUserName,
      selfId,
      avatarUrl,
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
    useRoomMessageSubscription(chatRoomId);
    const reportProfileRef = useRef<ReportSheetRef>(null);
    const [currMessageId, setCurrMessageId] = useState('');
    const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
      null
    );
    const prevMessagesLengthRef = useRef<number>(0);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const [appState, setAppState] = useState(AppState.currentState);
    const { mutate } = useUpdateLastReadTimeMutation();

    const messagesData = useMemo(() => {
      // Pages come in newest-first order from the query (descending).
      // Flatten and reverse so that index 0 = oldest message, which is
      // what alignItemsAtEnd + maintainScrollAtEnd expect for a chat interface.
      const flatMessages = data?.pages.flat() || [];
      return flatMessages.reverse();
    }, [data?.pages]);

    const {
      mostRecentSeenMessageId,
      mostRecentDeliveredMessageId,
      lastReadInfoMsg,
    } = useMemo(() => {
      if (!isReadReceiptEnabled || messagesData.length === 0) {
        return {
          mostRecentSeenMessageId: null,
          mostRecentDeliveredMessageId: null,
        };
      }

      let mostRecentSeenMessageId: string | null = null;
      let mostRecentDeliveredMessageId: string | null = null;

      const lastReadInfoMsg = messagesData.find(
        (msg) =>
          msg.jsonMessage?.type === 'lastReadInfo' &&
          'senderId' in msg.jsonMessage &&
          msg.jsonMessage.senderId !== selfId
      );

      const lastReadTimestamp = lastReadInfoMsg?.jsonMessage
        ? 'createdAt' in lastReadInfoMsg.jsonMessage
          ? lastReadInfoMsg.jsonMessage.createdAt
          : null
        : null;

      // Data is now oldest-first. Iterate backwards (from newest = last index)
      // to find the most recent seen/delivered status messages.
      let foundSeen = false;
      let foundDelivered = false;
      let encounteredOtherUserMessage = false;

      for (let i = messagesData.length - 1; i >= 0; i--) {
        const msg = messagesData[i];

        // Skip non-message types
        if (msg.type === 'lastReadInfo' || msg.type === 'dateStamp') continue;

        const jsonMsg = msg.jsonMessage;
        if (!jsonMsg || !('senderId' in jsonMsg)) continue;

        // If we encounter a message from the other user, it means they replied.
        // Any "Seen" status before this reply is implicit and should be suppressed.
        if (jsonMsg.senderId !== selfId) {
          encounteredOtherUserMessage = true;
          continue;
        }

        // Message is from self
        const messageTimestamp = jsonMsg.createdAt;

        // Check for Delivered status (most recent message from self not yet seen)
        if (
          !foundDelivered &&
          (lastReadTimestamp === null || messageTimestamp > lastReadTimestamp)
        ) {
          mostRecentDeliveredMessageId = msg.messageId;
          foundDelivered = true;
        }

        // Check for Seen status (most recent message from self that is seen)
        if (
          !foundSeen &&
          lastReadTimestamp !== null &&
          messageTimestamp <= lastReadTimestamp
        ) {
          // Only show Seen if the other user hasn't replied since then
          if (!encounteredOtherUserMessage) {
            mostRecentSeenMessageId = msg.messageId;
          }
          foundSeen = true;
        }

        if (foundDelivered && foundSeen) break;
      }

      return {
        mostRecentSeenMessageId,
        mostRecentDeliveredMessageId,
        lastReadInfoMsg,
      };
    }, [messagesData, isReadReceiptEnabled, selfId]);

    const messages = useMemo(() => {
      const isSameDay = (t1?: number, t2?: number): boolean => {
        if (!t1 || !t2) return false;
        return new Date(t1).toDateString() === new Date(t2).toDateString();
      };

      // Data is oldest-first. A "new day" separator should appear ABOVE the first
      // message of a new day. In this ordering, that means whenever the current
      // message is on a different day than the PREVIOUS (chronologically older) message.
      return messagesData.map((msg, index) => {
        if (msg.type === 'lastReadInfo') return msg;

        // Find the previous chronologically older message that is actually displayed
        let prevDisplayedIndex = index - 1;
        while (
          prevDisplayedIndex >= 0 &&
          messagesData[prevDisplayedIndex].type === 'lastReadInfo'
        ) {
          prevDisplayedIndex--;
        }

        // isNewDay = true if this is the first message of the day
        // (either the very first message overall, or the day changed vs previous msg)
        const isNewDayMessage =
          prevDisplayedIndex < 0 ||
          !isSameDay(msg.createdAt, messagesData[prevDisplayedIndex].createdAt);

        if (isNewDayMessage !== msg.isNewDay) {
          return {
            ...msg,
            isNewDay: isNewDayMessage,
          };
        }
        return msg;
      });
    }, [messagesData]);

    // Track the newest message (last in oldest-first array) to detect incoming messages
    const prevNewestMessageIdRef = useRef<string | undefined>(
      messages[messages.length - 1]?.messageId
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
            otherUserId: otherUserId,
          });
        }, 500);
      }
    }, [appState, chatRoomId, mutate, otherUserId]);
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

    // With oldest-first ordering, the newest message is the last element.
    // This key is used as a memo dependency to detect when new messages arrive.
    const messageKey = messages?.[messages.length - 1]
      ? `${messages[messages.length - 1].messageId}`
      : null;
    const lastMyMessageId = useMemo(() => {
      if (!showReceiptNudgeOnLastMsg || !messageKey) return null;
      // findLast returns the newest (last in oldest-first array) non-lastReadInfo message
      const lastMsg = messages.findLast((msg) => msg.type !== 'lastReadInfo');
      // Cast to any to access senderId which might not exist on all Message types (e.g. DateStamp)
      return lastMsg?.jsonMessage?.senderId === selfId
        ? lastMsg?.messageId ?? null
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
      // The newest message is always the last item in oldest-first ordering
      const currentNewestMessageId = messages[messages.length - 1]?.messageId;
      if (prevMessagesLengthRef.current !== messages.length) {
        mutate({
          chatRoomId: chatRoomId,
          isCustomerSupport: false,
          otherUserId: otherUserId,
        });

        // maintainScrollAtEnd on LegendList automatically scrolls to the bottom
        // when new items are appended and the user is near the end. We must NOT
        // call scrollToEnd here manually — doing so before the list has re-rendered
        // with the new data causes it to scroll to the wrong position (the top).

        prevMessagesLengthRef.current = messages.length;
        prevNewestMessageIdRef.current = currentNewestMessageId;
      }
    }, [messages, mutate, chatRoomId, otherUserId]);
    const renderItem = useCallback(
      ({ item, index }: { item: DBMessageV2; index: number }) => {
        if (item.type === 'lastReadInfo') return null;
        return (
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
            lastReadTime={lastReadInfoMsg?.jsonMessage?.createdAt || Date.now()}
            mostRecentDeliveredMessageId={mostRecentDeliveredMessageId}
            mostRecentSeenMessageId={mostRecentSeenMessageId}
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
        );
      },
      [
        _aiHelperCallback,
        avatarUrl,
        chatRoomId,
        hoursLeft,
        isDeleted,
        isEmptyChat,
        highlightIndex,
        lastMyMessageId,
        isReadReceiptEnabled,
        lastReadInfoMsg?.jsonMessage?.createdAt,
        mostRecentDeliveredMessageId,
        mostRecentSeenMessageId,
        openPickupLineSheet,
        openReportSheets,
        otherUserId,
        otherUserName,
        readReceiptOption,
        rematchInfo,
        scrollToIndexOrOffset,
        selfId,
        showAiPickupline,
        showReceiptNudgeOnLastMsg,
        showTimerHeader,
        usermatchType,
        onClickAppAction,
        onPressReply,
      ]
    );
    const keyExtractor = useCallback((item: DBMessageV2) => {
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

    // In a chat interface with oldest-first data, reaching the START (top)
    // of the list means the user is scrolling up toward older messages.
    // LegendList's onStartReached is the correct hook for loading more pages.
    const _onStartReached = useCallback(() => {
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

    // Scroll to the bottom (newest message) once after the first render.
    // maintainScrollAtEnd keeps us there for subsequent new messages, but it
    // only fires when you are already near the bottom — it does NOT do the
    // initial jump from offset 0.
    const isNearBottomRef = useRef<boolean>(true);
    const hasScrolledToEndOnce = useRef<boolean>(false);
    const renderStartTime = useRef(Date.now());
    const initialRenderDone = useRef<boolean>(false);
    const onLayout = useCallback(() => {
      if (messages?.length) {
        if (!hasScrolledToEndOnce.current) {
          listRef &&
            typeof listRef !== 'function' &&
            listRef.current?.scrollToEnd({ animated: false });
          hasScrolledToEndOnce.current = true;
        }

        if (!initialRenderDone.current) {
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
      }
    }, [chatRoomId, listRef, messages?.length]);
    const onScroll = useCallback(
      (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } =
          event.nativeEvent;
        const distanceFromBottom =
          contentSize.height - layoutMeasurement.height - contentOffset.y;
        isNearBottomRef.current = distanceFromBottom < 100;
      },
      []
    );

    useEffect(() => {
      const subscription = Keyboard.addListener('keyboardDidShow', () => {
        if (!isNearBottomRef.current) return;
        listRef &&
          typeof listRef !== 'function' &&
          listRef.current?.scrollToEnd({ animated: true });
      });
      return () => subscription.remove();
    }, [listRef]);
    return (
      <>
        <Show
          fallback={<View style={{ flex: 1 }} />}
          when={messages.length > 0}
        >
          <>
            <LegendList
              ref={listRef}
              alignItemsAtEnd
              maintainScrollAtEnd
              contentContainerStyle={styles.list}
              data={messages}
              keyExtractor={keyExtractor}
              keyboardShouldPersistTaps="handled"
              maintainScrollAtEndThreshold={0.1}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
              getItemType={(item: DBMessageV2) =>
                item.type || 'unknown_message'
              }
              onLayout={onLayout}
              onScroll={onScroll}
              onStartReached={_onStartReached}
              onStartReachedThreshold={0.5}
              onViewableItemsChanged={_onViewableItemsChanged}
            />
            {/* Loading indicator shown at the top when fetching older messages */}
            <Show when={isFetchingNextPage}>
              <View
                style={{
                  position: 'absolute',
                  top: 20,
                  alignSelf: 'center',
                }}
              >
                <ActivityIndicator
                  color={colors.typography.vampireBlack}
                  style={styles.spinnerWrapper}
                />
              </View>
            </Show>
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
  mostRecentSeenMessageId: string | null;
  mostRecentDeliveredMessageId: string | null;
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
    mostRecentSeenMessageId,
    mostRecentDeliveredMessageId,
    lastReadTime,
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
      width: '100%' as const,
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

    const categorizeTimeDifference = useCallback((timestamp: number) => {
      if (!timestamp) return 'Seen now';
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
      return item.messageId === mostRecentSeenMessageId;
    }, [
      isReadReceiptEnabled,
      isMyMessage,
      isMessageDeleted,
      item,
      mostRecentSeenMessageId,
    ]);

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

      const isDelivered = item.messageId === mostRecentDeliveredMessageId;

      return isDelivered;
    }, [
      isReadReceiptEnabled,
      isMyMessage,
      isMessageDeleted,
      shouldShowSeen,
      item.messageId,
      mostRecentDeliveredMessageId,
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
                {categorizeTimeDifference(jsonMessage.createdAt)}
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
                : false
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
              {categorizeTimeDifference(lastReadTime)}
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
              {categorizeTimeDifference(lastReadTime)}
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
              : false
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
