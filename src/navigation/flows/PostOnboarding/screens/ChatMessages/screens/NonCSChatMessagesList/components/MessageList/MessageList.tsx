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
import { Message as ChatMessage, DBMessage, MatchActionType } from '@types';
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
import { useRealm } from '@realm/react';
import { useUpdateLastReadTimeMutation } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import React from 'react';
import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';
import { ReadReceiptOption } from '../Message/types';
type MessageItemProps = {
  item: DBMessage;
  index: number;
  lastMyMessageId: string;
  highlightIndex: number;
  selfId: number;
  messages: DBMessage[];
  _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
  avatarUrl: string;
  chatRoomId: string;
  isDeleted: boolean;
  otherUserName: string;
  readReceiptOption?: ReadReceiptOption;
  rematchInfo?: string;
  usermatchType?: MatchActionType;
  openReportSheets: (messageId: string) => void;
  showAiPickupline?: boolean;
  openPickupLineSheet: () => void;
  readReceiptNudgeView: React.FC;
  onPressReply: (parentMessageId: string) => void;
  lastReadTime: number;
  isReadReceiptEnabled: boolean;
};
const MessageItem = React.memo(
  ({
    item,
    index,
    lastMyMessageId,
    highlightIndex,
    selfId,
    messages,
    _aiHelperCallback,
    avatarUrl,
    chatRoomId,
    isDeleted,
    otherUserName,
    readReceiptOption,
    rematchInfo,
    usermatchType,
    openReportSheets,
    showAiPickupline,
    openPickupLineSheet,
    readReceiptNudgeView,
    onPressReply,
    lastReadTime,
    isReadReceiptEnabled,
  }: MessageItemProps) => {
    const pressReply = () => {
      onPressReply(parentMessageId);
    };
    const isLastMessage = index === 0;
    const jsonMessage = JSON.parse(item.chatMessage) as ChatMessage;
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
    const parentMessageId =
      jsonMessage.type === 'mediaReply' || jsonMessage.type === 'textReply'
        ? jsonMessage.reply.messageId
        : '';
    const isDateStamp = item.type === 'dateStamp';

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
        return `Seen ${diffMonths} ${diffMonths > 1 ? 'months' : 'month'} ago`;
      } else {
        return `Seen ${diffYears} ${diffYears > 1 ? 'years' : 'year'} ago`;
      }
    };

    // Check if the current message is on a different day than the previous one
    const isNewDay =
      (index < messages.length &&
        !isDateStamp &&
        !getIsOnSameDay(item.createdAt, messages[index + 1]?.createdAt ?? 0)) ||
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
      const messageContent = (
        <View style={messageWrapperStyle}>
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
        {jsonMessage.type === 'matchCompatibility' && showAiPickupline ? (
          <PickupLineIntervention onPress={openPickupLineSheet} />
        ) : null}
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
    const { data, fetchNextPage, isFetching, hasNextPage, isLoading } =
      useChatMessagesQuery({
        chatRoomId,
      });
    const reportProfileRef = useRef<ReportSheetRef>(null);
    const [appState, setAppState] = useState(AppState.currentState);
    const { mutate } = useUpdateLastReadTimeMutation();
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const realm = useRealm();

    const markedSeenRef = useRef(false);
    const hasOtherUserSentMessage = useRef(false);
    const hasMarkedDelivered = useRef(false);

    const [messages, setMessages] = useState([] as DBMessage[]);
    const [currMessageId, setCurrMessageId] = useState('');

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
      return () => filteredObjects.removeAllListeners();
    }, [appState, chatRoomId, mutate, realm]);
    const messagesList = data?.pages.flat(1) ?? [];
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
            scrollToIndexOrOffset({ index: scrollIndex });
          }
        }
      },
      [messages, scrollToIndexOrOffset]
    );
    type MessageItemProps = {
      item: DBMessage;
      index: number;
      lastMyMessageId: string;
      highlightIndex: number;
      selfId: number;
      messages: DBMessage[];
      _aiHelperCallback?: (
        type: AIHelperCallbackEnum,
        messageId: string
      ) => void;
      avatarUrl: string;
      chatRoomId: string;
      isDeleted: boolean;
      otherUserName: string;
      readReceiptOption?: ReadReceiptOption;
      rematchInfo?: string;
      usermatchType?: MatchActionType;
      openReportSheets: (messageId: string) => void;
      showAiPickupline?: boolean;
      openPickupLineSheet: () => void;
      readReceiptNudgeView: React.FC;
      onPressReply: (parentMessageId: string) => void;
      lastReadTime: number;
      isReadReceiptEnabled: boolean;
    };
    const renderItem = useCallback(
      ({ item, index }: { item: DBMessage; index: number }) => {
        return (
          <MessageItem
            item={item}
            index={index}
            lastMyMessageId={lastMyMessageId}
            highlightIndex={highlightIndex}
            selfId={selfId}
            avatarUrl={avatarUrl}
            chatRoomId={chatRoomId}
            messages={messages}
            _aiHelperCallback={_aiHelperCallback}
            isDeleted={isDeleted}
            otherUserName={otherUserName}
            readReceiptOption={readReceiptOption}
            rematchInfo={rematchInfo}
            usermatchType={usermatchType}
            openReportSheets={openReportSheets}
            showAiPickupline={showAiPickupline}
            openPickupLineSheet={openPickupLineSheet}
            readReceiptNudgeView={readReceiptNudgeView}
            onPressReply={onPressReply}
            lastReadTime={lastReadTime}
            isReadReceiptEnabled={isReadReceiptEnabled}
          />
        );
      },
      [
        _aiHelperCallback,
        avatarUrl,
        chatRoomId,
        highlightIndex,
        isDeleted,
        isReadReceiptEnabled,
        lastMyMessageId,
        lastReadTime,
        messages,
        onPressReply,
        openPickupLineSheet,
        openReportSheets,
        otherUserName,
        readReceiptNudgeView,
        readReceiptOption,
        rematchInfo,
        selfId,
        showAiPickupline,
        usermatchType,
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
