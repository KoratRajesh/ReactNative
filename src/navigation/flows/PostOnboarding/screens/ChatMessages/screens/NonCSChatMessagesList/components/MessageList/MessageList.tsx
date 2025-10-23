import {
  ActivityIndicator,
  Animated,
  AppState,
  AppStateStatus,
  FlatList,
  Pressable,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BottomSheetRef,
  DeliveredIcon,
  ReadIcon,
  Show,
  StyledText,
} from '@components';
import { Message as ChatMessage, DBMessage } from '@types';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import Message from '../Message';
import { PickupLineIntervention } from '../AIDatingCoach';
import type { Props } from './types';
import { ReportProfileSheets } from '@navigation/flows/Common';
import { colors } from '@foundation';
import styles from './styles';
import { useSQLiteContext } from 'expo-sqlite';
import { addDatabaseChangeListener } from 'expo-sqlite';
import { getMessagesByChatroomId } from '@db/sqllite';
import { useUpdateLastReadTimeMutation } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import React from 'react';

// Memoized component for individual message items
const MessageItem = React.memo<{
  item: DBMessage;
  index: number;
  isHighlighted: boolean;
  isMyLastMsg: boolean;
  nextMessageCreatedAt: number;
  selfId: number;
  lastReadTime: number;
  isReadReceiptEnabled: boolean;
  avatarUrl: string;
  chatRoomId: string;
  isDeleted: boolean;
  otherUserName: string | undefined;
  readReceiptOption: Props['readReceiptOption'];
  rematchInfo: Props['rematchInfo'];
  usermatchType: Props['usermatchType'];
  showAiPickupline: boolean | undefined;
  openPickupLineSheet: Props['openPickupLineSheet'];
  readReceiptNudgeView: React.ReactNode | undefined;
  _aiHelperCallback: Props['_aiHelperCallback'];
  openReportSheets: (messageId: string) => void;
  onClickAppAction: (action: string) => void;
  onRetry: () => Promise<void>;
  onPressReply: (parentMessageId: string) => void;
}>(
  ({
    item,
    index,
    isHighlighted,
    isMyLastMsg,
    nextMessageCreatedAt,
    selfId,
    lastReadTime,
    isReadReceiptEnabled,
    avatarUrl,
    chatRoomId,
    isDeleted,
    otherUserName,
    readReceiptOption,
    rematchInfo,
    usermatchType,
    showAiPickupline,
    openPickupLineSheet,
    readReceiptNudgeView,
    _aiHelperCallback,
    openReportSheets,
    onClickAppAction,
    onRetry,
    onPressReply,
  }) => {
    const jsonMessage = useMemo(
      () => JSON.parse(item.chatMessage) as ChatMessage,
      [item.chatMessage]
    );

    const parentMessageId = useMemo(() => {
      if (
        'type' in jsonMessage &&
        (jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply')
      ) {
        return 'reply' in jsonMessage ? jsonMessage.reply.messageId : '';
      }
      return '';
    }, [jsonMessage]);

    const pressReply = useCallback(() => {
      onPressReply(parentMessageId);
    }, [onPressReply, parentMessageId]);

    const isLastMessage = index === 0;
    const isDateStamp = item.type === 'dateStamp';

    const messageWrapperStyle = useMemo(() => {
      const senderId = 'senderId' in jsonMessage ? jsonMessage.senderId : null;
      const msgType = 'type' in jsonMessage ? jsonMessage.type : '';
      const shouldAddPadding = ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(msgType);

      return {
        width: '100%' as const,
        backgroundColor: isHighlighted
          ? colors.common.black + convertBase100ToHex(16)
          : colors.common.transparent,
        paddingLeft: shouldAddPadding ? (senderId != selfId ? 12 : 0) : 0,
        paddingRight: shouldAddPadding ? (senderId === selfId ? 12 : 0) : 0,
        gap: 12,
        marginTop: 12,
      };
    }, [isHighlighted, jsonMessage, selfId]);

    // Calculate seen/delivered status
    const showDelivered = useMemo(() => {
      if (index !== 0) return false;
      if (!('senderId' in jsonMessage && 'createdAt' in jsonMessage))
        return false;
      return (
        jsonMessage.createdAt > lastReadTime &&
        jsonMessage.senderId === selfId &&
        isReadReceiptEnabled &&
        jsonMessage.sendStatus === 'sent'
      );
    }, [index, jsonMessage, lastReadTime, isReadReceiptEnabled, selfId]);

    const showSeen = useMemo(() => {
      if (!('senderId' in jsonMessage && 'createdAt' in jsonMessage))
        return false;
      if (jsonMessage.senderId !== selfId) return false;
      if (jsonMessage.sendStatus !== 'sent') return false;
      if (!isReadReceiptEnabled) return false;

      const hasNotReadMessage = lastReadTime > jsonMessage.createdAt;
      return hasNotReadMessage;
    }, [jsonMessage, lastReadTime, isReadReceiptEnabled, selfId]);

    const categorizeTimeDifference = useCallback((timestamp: number) => {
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

    const isNewDay = useMemo(
      () =>
        (!isDateStamp &&
          !getIsOnSameDay(item.createdAt, nextMessageCreatedAt)) ||
        item.type === 'matchCompatibility',
      [isDateStamp, item.createdAt, item.type, nextMessageCreatedAt]
    );

    const messageContent = (
      <View style={messageWrapperStyle}>
        {!!isNewDay && (
          <Message
            enableNewLongPressUi
            _aiHelperCallback={_aiHelperCallback}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            isDeletedChatroom={isDeleted}
            otherUserName={otherUserName ?? ''}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
            selfUserId={selfId}
            usermatchType={usermatchType}
            data={{
              type: 'dateStamp',
              time: item?.createdAt ?? 0,
            }}
            onClickAppAction={onClickAppAction}
            onPressReply={pressReply}
            onReportProfile={openReportSheets}
            onRetry={onRetry}
          />
        )}
        <Message
          enableNewLongPressUi
          _aiHelperCallback={_aiHelperCallback}
          avatarUrl={avatarUrl}
          chatRoomId={chatRoomId}
          data={jsonMessage}
          isDeletedChatroom={isDeleted}
          otherUserName={otherUserName ?? ''}
          readReceiptOption={readReceiptOption}
          rematchInfo={rematchInfo}
          selfUserId={selfId}
          usermatchType={usermatchType}
          onClickAppAction={onClickAppAction}
          onPressReply={pressReply}
          onReportProfile={openReportSheets}
          onRetry={onRetry}
        />
        {'type' in jsonMessage &&
        jsonMessage.type === 'matchCompatibility' &&
        showAiPickupline ? (
          <PickupLineIntervention onPress={openPickupLineSheet} />
        ) : null}
        <Show when={showDelivered}>
          <View
            style={{
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',
              top: -4,
              right: isNewDay ? 0 : 12,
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
        <Show when={showSeen}>
          <View
            style={{
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',
              top: isNewDay ? -4 : 4,
              right: isNewDay ? 12 : 0,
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
                ? categorizeTimeDifference(lastReadTime)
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
  },
  (prevProps, nextProps) => {
    // Custom comparison function for React.memo
    // Return true if props are equal (skip re-render), false if different (re-render)
    // Note: We don't compare index because when new messages are added, all indices shift
    // The item reference and content is what matters
    const isEqual =
      prevProps.item === nextProps.item && // Check object reference first
      prevProps.isHighlighted === nextProps.isHighlighted &&
      prevProps.isMyLastMsg === nextProps.isMyLastMsg &&
      prevProps.nextMessageCreatedAt === nextProps.nextMessageCreatedAt;

    return isEqual;
  }
);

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
    },
    listRef
  ) => {
    const messageSnapshotCache = useRef(new Map<string, DBMessage>());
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
    // Load messages from SQLite
    const createStableSnapshot = (realmMessages: DBMessage[]) => {
      const newCache = new Map();
      const snapshot = realmMessages.map((msg) => {
        const cacheKey = `${msg.messageId}-${msg.updatedAt}`;
        const cached = messageSnapshotCache.current.get(cacheKey);

        if (cached) {
          newCache.set(cacheKey, cached);
          return cached;
        }

        const newSnapshot = {
          ...msg,
          chatMessage: msg.chatMessage,
          updatedAt: msg.updatedAt,
        };
        newCache.set(cacheKey, newSnapshot);
        return newSnapshot;
      });

      messageSnapshotCache.current = newCache;
      return snapshot;
    };
    const loadMessages = useCallback(async () => {
      try {
        const roomMessages = await getMessagesByChatroomId(db, chatRoomId);
        setMessages(createStableSnapshot(roomMessages));
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    }, [db, chatRoomId]);

    // Load messages when chatroomId changes
    useEffect(() => {
      if (chatRoomId) {
        loadMessages();
      }
    }, [chatRoomId, loadMessages]);

    useEffect(() => {
      if (!chatRoomId) return;

      const handleDatabaseChange = async (event: {
        tableName: string;
        rowId: number;
        databaseName: string;
      }) => {
        // Only reload if the change is related to messages table
        if (event.tableName === 'messages') {
          loadMessages();
          if (appState === 'active') {
            mutate({
              chatRoomId: chatRoomId,
              isCustomerSupport: false,
            });
          }
        }
      };

      // Add database change listener
      const removeListener = addDatabaseChangeListener(handleDatabaseChange);

      return () => {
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

    // const listFooterComponent = () => {
    //   const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;

    //   return (
    //     <Show when={isFetching}>
    //       <View>
    //         <ActivityIndicator
    //           color={colors.typography.vampireBlack}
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

    const onRetry = useCallback(async () => {
      console.log('retry');
    }, []);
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

    // Store messages in ref so renderItem doesn't need it as dependency
    const messagesRef = useRef(messages);
    messagesRef.current = messages;

    const renderItem = useCallback(
      ({ item, index }: { item: DBMessage; index: number }) => {
        const isMyLastMsg = item.messageId === lastMyMessageId;
        const isHighlighted = index === highlightIndex;
        const nextMessageCreatedAt =
          messagesRef.current[index + 1]?.createdAt ?? 0;

        return (
          <MessageItem
            _aiHelperCallback={_aiHelperCallback}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            index={index}
            isDeleted={isDeleted}
            isHighlighted={isHighlighted}
            isMyLastMsg={isMyLastMsg}
            isReadReceiptEnabled={isReadReceiptEnabled}
            item={item}
            lastReadTime={lastReadTime}
            nextMessageCreatedAt={nextMessageCreatedAt}
            openPickupLineSheet={openPickupLineSheet}
            openReportSheets={openReportSheets}
            otherUserName={otherUserName}
            readReceiptNudgeView={readReceiptNudgeView}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
            selfId={selfId}
            showAiPickupline={showAiPickupline}
            usermatchType={usermatchType}
            onClickAppAction={onClickAppAction}
            onPressReply={onPressReply}
            onRetry={onRetry}
          />
        );
      },
      [
        lastMyMessageId,
        highlightIndex,
        selfId,
        lastReadTime,
        isReadReceiptEnabled,
        avatarUrl,
        chatRoomId,
        isDeleted,
        otherUserName,
        readReceiptOption,
        rematchInfo,
        usermatchType,
        showAiPickupline,
        openPickupLineSheet,
        readReceiptNudgeView,
        _aiHelperCallback,
        openReportSheets,
        onClickAppAction,
        onRetry,
        onPressReply,
      ]
    );
    const keyExtractor = (item) => {
      if (!item) return '';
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

    const reportProfile = useCallback(
      (data: ReportFnProps) => {
        const message = messages.find((msg) => msg.messageId === currMessageId);
        if (!message || !currMessageId) return;
        const jsonMessage = JSON.parse(message.chatMessage) as ChatMessage;
        if (onReportProfile && jsonMessage && 'type' in jsonMessage) {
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
      if (appState === 'active')
        mutate({
          chatRoomId: chatRoomId,
          isCustomerSupport: false,
        });
    }, [appState, chatRoomId, mutate]);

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
                    isDeletedChatroom={isDeleted ?? false}
                    otherUserName={otherUserName ?? ''}
                    readReceiptOption={readReceiptOption}
                    rematchInfo={rematchInfo}
                    selfUserId={selfId}
                    usermatchType={usermatchType}
                    onPressReply={() => {}}
                    onReportProfile={openReportSheets}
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
