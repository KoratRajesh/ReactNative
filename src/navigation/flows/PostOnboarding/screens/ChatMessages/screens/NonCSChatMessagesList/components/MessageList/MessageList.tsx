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
import { Message as ChatMessage, DBMessage, DBMessageV2 } from '@types';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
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
  Animated,
  AppState,
  AppStateStatus,
  FlatList,
  Pressable,
  View,
} from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { getMessagesByChatroomId } from '@db';
import { colors } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { ReportProfileSheets } from '@navigation/flows/Common';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { addDatabaseChangeListener, useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { PickupLineIntervention } from '../AIDatingCoach';
import Message from '../Message';
import styles from './styles';
import type { Props } from './types';

const MessageList = forwardRef<FlatList<ChatMessage> | null, Props>(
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
    const { data, fetchNextPage, isFetching, hasNextPage, isLoading } =
      useChatMessagesQuery({
        chatRoomId,
      });
    const reportProfileRef = useRef<ReportSheetRef>(null);
    const [appState, setAppState] = useState(AppState.currentState);
    const { mutate } = useUpdateLastReadTimeMutation();
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const db = useSQLiteContext();
    const [messages, setMessages] = useState([] as DBMessage[]);
    const [currMessageId, setCurrMessageId] = useState('');
    const messageSnapshotCache = useRef<Map<string, any>>(new Map()); // eslint-disable-line
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
      null
    );
    const createStableSnapshot = useCallback((realmMessages: DBMessage[]) => {
      const newCache = new Map();
      const snapshot = realmMessages.map((msg, index) => {
        const current = `${msg.messageId}-${msg.updatedAt}`;
        const prev = `${realmMessages?.[index - 1]?.messageId || ''}-${
          realmMessages?.[index - 1]?.updatedAt || ''
        }`;
        const next = `${realmMessages?.[index + 1]?.messageId || ''}-${
          realmMessages?.[index + 1]?.updatedAt || ''
        }`;
        const cacheKey = `${current}_${prev}_${next}`; //`${msg.messageId}-${msg.updatedAt}`;
        const cached = messageSnapshotCache.current.get(cacheKey);

        if (cached) {
          newCache.set(cacheKey, cached);
          return cached;
        }
        const jsonMessage = JSON.parse(msg.chatMessage || '{}') as ChatMessage;
        const isDateStamp = msg.type === 'dateStamp';
        const isNewDay =
          msg.type === 'matchCompatibility' ||
          (index < realmMessages.length &&
            !isDateStamp &&
            !getIsOnSameDay(
              msg.createdAt,
              realmMessages[index + 1]?.createdAt ?? 0
            ));
        const newSnapshot = {
          ...msg,
          chatMessage: msg.chatMessage,
          updatedAt: msg.updatedAt,
          isNewDay,
          jsonMessage,
        };
        newCache.set(cacheKey, newSnapshot);
        return newSnapshot;
      });

      messageSnapshotCache.current = newCache;
      return snapshot;
    }, []);
    const loadMessages = useCallback(async () => {
      try {
        const roomMessages = await getMessagesByChatroomId(db, chatRoomId);
        const messages = createStableSnapshot(
          Array.from(roomMessages) as unknown as DBMessage[]
        );
        setMessages(messages);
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
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    }, [db, chatRoomId, createStableSnapshot, appState, mutate]);
    useEffect(() => {
      const messageList = Array.from(messages);
      messageList[0] = { ...messageList[0] };
      messageList[1] = { ...messageList[1] };
      setMessages(messageList);
    }, [lastReadTime]); // eslint-disable-line
    useEffect(() => {
      if (!chatRoomId) return;

      const handleDatabaseChange = async (event: {
        tableName: string;
        rowId: number;
        databaseName: string;
      }) => {
        // Only reload if the change is related to messages table
        if (event.tableName === 'messages') {
          if (timeout.current) {
            clearTimeout(timeout.current);
          }
          timeout.current = setTimeout(() => {
            loadMessages();
          }, 100);
        }
      };

      // Add database change listener
      const removeListener = addDatabaseChangeListener(handleDatabaseChange);

      return () => {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        removeListener.remove();
      };
    }, [chatRoomId, loadMessages, appState, mutate]);
    const messagesList = data?.pages.flat(1) ?? [];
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

    const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;
    const isDeleted =
      (chatroom?.isClosed || (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
      false;

    const messageKey = messages?.[0] ? `${messages[0].messageId}` : null;
    const lastMyMessageId = useMemo(() => {
      if (!showReceiptNudgeOnLastMsg || !messageKey) return null;
      const lastMsg = messages[0];
      if (!lastMsg?.chatMessage) return null;

      try {
        const json = JSON.parse(lastMsg.chatMessage) as ChatMessage;
        return json?.senderId === selfId ? lastMsg.messageId ?? null : null;
      } catch {
        return null;
      }
    }, [messageKey, messages, selfId, showReceiptNudgeOnLastMsg]);

    /*const readReceiptNudgeView = useMemo(() => {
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
    }, [readReceiptOption, showReceiptNudgeOnLastMsg]);*/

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
    const renderItem = useCallback(
      ({ item, index }: { item: DBMessageV2; index: number }) => {
        return (
          <MessageItem
            _aiHelperCallback={_aiHelperCallback}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            highlightIndex={highlightIndex}
            hoursLeft={hoursLeft}
            index={index}
            isDeleted={isDeleted}
            isEmptyChat={isEmptyChat}
            isReadReceiptEnabled={isReadReceiptEnabled}
            item={item}
            lastMyMessageId={lastMyMessageId}
            lastReadTime={lastReadTime}
            openPickupLineSheet={openPickupLineSheet}
            openReportSheets={openReportSheets}
            otherUserId={otherUserId}
            otherUserName={otherUserName}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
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
        (item.updateAt?.toString() || '') +
        (item.createAt?.toString() || '')
      );
    }, []);

    const reportProfile = useCallback(
      (data: ReportFnProps) => {
        const message = messages.find((msg) => msg.messageId === currMessageId);
        if (!message || !currMessageId) return;
        const jsonMessage = JSON.parse(message.chatMessage) as ChatMessage;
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
    const _onScroll = useCallback(
      (event) => {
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
      },
      [fetchNextPage, hasNextPage, isFetching]
    );
    const _onScrollToIndexFailed = useCallback(
      (info) => {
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
      },
      [listRef, messages.length, scrollToIndexOrOffset]
    );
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
              color={colors.typography.vampireBlack}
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
    if (isLoading) {
      return (
        <View style={{ flex: 1 }}>
          <ActivityIndicator
            color={colors.typography.vampireBlack}
            style={styles.spinnerWrapper}
          />
        </View>
      );
    }
    return (
      <>
        <Show
          fallback={<View style={{ flex: 1 }} />}
          when={messages.length > 0}
        >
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
              onScroll={_onScroll}
              onScrollToIndexFailed={_onScrollToIndexFailed}
              onViewableItemsChanged={_onViewableItemsChanged}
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
                    onReportProfile={openReportSheets}
                  />
                </Show>
              </View>
            </Show>
          </>
        </Show>
        <InviteConnectionsBottomSheet ref={bottomSheetRef} showRewardCard />
        <ReportProfileSheets
          ref={reportProfileRef}
          flow="message"
          reportProfile={reportProfile}
        />
      </>
    );
  }
);

const AnimatedView = React.memo(
  ({ children }: { children: React.ReactNode }) => {
    const translateY = useRef(new Animated.Value(80)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }, [translateY, opacity]);

    return (
      <Animated.View
        style={{
          transform: [{ translateY: translateY }],
          opacity: opacity,
        }}
      >
        {children}
      </Animated.View>
    );
  }
);

export default MessageList;

type MessageItemProps = Props & {
  item: DBMessageV2;
  index: number;
  onPressReply: (parentMessageId: string) => void;
  lastMyMessageId: string | null;
  highlightIndex: number;
  isDeleted: boolean;
  onClickAppAction: (action: string) => void;
  openReportSheets: (messageId: string) => void;
};

const MessageItem = React.memo(
  ({
    item,
    index,
    selfId,
    _aiHelperCallback,
    showAiPickupline,
    avatarUrl,
    chatRoomId,
    otherUserName,
    readReceiptOption,
    rematchInfo,
    usermatchType,
    lastReadTime,
    isReadReceiptEnabled,
    onPressReply,
    lastMyMessageId,
    highlightIndex,
    isDeleted,
    onClickAppAction,
    openReportSheets,
    openPickupLineSheet,
    showReceiptNudgeOnLastMsg,
    showTimerHeader = false,
    isEmptyChat,
    hoursLeft = 0,
    otherUserId,
  }: MessageItemProps) => {
    const markedSeenRef = useRef(false);
    const hasOtherUserSentMessage = useRef(false);
    const hasMarkedDelivered = useRef(false);
    // Clone the message to avoid mutating the cached object
    const jsonMessage = { ...item.jsonMessage } as ChatMessage;
    const parentMessageId =
      jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply'
        ? jsonMessage.reply.messageId
        : '';
    const isLastMessage = index === 0;
    const isMyLastMsg = item.messageId === lastMyMessageId;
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
      gap: 12,
      marginTop: 12,
    };
    const pressReply = useCallback(() => {
      onPressReply(parentMessageId);
    }, [onPressReply, parentMessageId]);
    if (index === 0) {
      markedSeenRef.current = false;
      hasOtherUserSentMessage.current = false;
      hasMarkedDelivered.current = false;
    }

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
    const categorizeTimeDifference = useCallback((timestamp) => {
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
        return `Seen ${diffMonths} ${diffMonths > 1 ? 'months' : 'month'} ago`;
      } else {
        return `Seen ${diffYears} ${diffYears > 1 ? 'years' : 'year'} ago`;
      }
    }, []);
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
          {jsonMessage.type === 'matchCompatibility' && showAiPickupline ? (
            <PickupLineIntervention onPress={openPickupLineSheet} />
          ) : null}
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
                right: 12,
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
          <Show when={isMyLastMsg}>{readReceiptNudgeView}</Show>
        </View>
      );
      if (isLastMessage) {
        return <AnimatedView>{messageContent}</AnimatedView>;
      }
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
        {jsonMessage.type === 'matchCompatibility' && showAiPickupline ? (
          <PickupLineIntervention onPress={openPickupLineSheet} />
        ) : null}
        <Show
          when={
            'showSeen' in jsonMessage && (jsonMessage.showSeen ?? false)
              ? jsonMessage.sendStatus === 'sent' && index === 0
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
              ? jsonMessage.sendStatus === 'sent' && index === 0
              : false
          }
        >
          <View
            style={{
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',
              top: -4,
              right: 12,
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
        <Show when={isMyLastMsg}>{readReceiptNudgeView}</Show>
      </View>
    );
    if (isLastMessage) {
      return <AnimatedView>{messageContent}</AnimatedView>;
    }
    return messageContent;
  },
  (prevProps, nextProps) => {
    const isEqual =
      prevProps.item === nextProps.item &&
      prevProps.item.updatedAt === nextProps.item.updatedAt;
    return isEqual;
  }
);
