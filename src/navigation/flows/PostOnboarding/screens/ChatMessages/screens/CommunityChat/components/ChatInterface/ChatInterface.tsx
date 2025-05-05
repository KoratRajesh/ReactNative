import * as Haptics from 'expo-haptics';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import { GuidelinesContainer, VerificationContainer } from './components';
import { Message, UserSentMessage } from '@types';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { ScreenFrame, Show } from '@components';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useCommunityMessagesQuery,
  useFetchInitData,
  useReportCommunityChat,
  useUserDetailsQuery,
} from '@hooks';

import { CommunityChatNavProp } from '../../types';
import FastImage from '@d11/react-native-fast-image';
import InputBox from '../InputBox';
import { KeyboardAdjustableFrame } from '../../../../components';
import { MessageView } from '../../../NonCSChatMessagesList/components';
import { Props } from './types';
import { ReportProfileSheets } from '@navigation/flows/Common';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import firestore from '@react-native-firebase/firestore';
import { styles } from './styles';
import { useNavigation } from '@react-navigation/native';

const ChatInterface = ({
  chatroomId,
  chatroomIdentifier,
  presentEditSheet,
  expandGestureSheet,
  initialMessageId,
}: Props) => {
  const [currMessageId, setCurrMessageId] = useState('second');
  const navigation = useNavigation<CommunityChatNavProp>();
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const { mutate } = useReportCommunityChat();
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
      userId: data.userId,
    }),
  });

  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const messagesRef = useRef<Message[]>([]);

  const updateLastReadTime = useCallback(async () => {
    const doc = firestore()
      .collection('user-profiles')
      .doc(`${userDetails?.userId ?? 0}`);
    const query = await doc.get();
    const data = query.data();
    if (!data) return;
    data['communities_joined'][chatroomIdentifier]['last_read_time'] =
      Date.now();

    doc.set(
      {
        communities_joined: data['communities_joined'],
      },
      { merge: true }
    );
  }, [chatroomIdentifier, userDetails?.userId]);

  const { data, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useCommunityMessagesQuery({ chatroomId });

  const messages = useMemo(() => {
    if (!data) return [];
    return data.pages.flat(1);
  }, [data]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  const onReportCallback = async (
    data: ReportFnProps,
    flow: 'profile' | 'message'
  ) => {
    const currentMessage = messages.find(
      (item) => item.messageId === currMessageId
    );
    if (!currentMessage) return;
    const reportedFromFlow = flow === 'message' ? 'chat_message' : 'chat';

    const messageContent =
      currentMessage.type === 'text' || currentMessage.type === 'textReply'
        ? currentMessage.content
        : currentMessage.type === 'media' ||
          currentMessage.type === 'mediaReply'
        ? currentMessage.content[0].thumbnailUrl
        : '';
    await mutate({
      payload: {
        community_identifier: chatroomIdentifier,
        message_content: messageContent,
        message_id: currentMessage.messageId,
        message_type: currentMessage.type as UserSentMessage['type'],
        report_reason: data.l1Reason,
        report_reason_more_text: data.otherReason,
        report_sub_reason: data.l2Reason ?? '',
        reported_from: reportedFromFlow,
        sender_id: currentMessage.senderId,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Toast.show({
      type: 'successToast',
      text1: `You reported the message`,
    });
  };

  const scrollToIndexOrOffset = ({
    index,
    offset,
  }: {
    index?: number;
    offset?: number;
  }) => {
    if (index) listRef.current?.scrollToIndex({ index, animated: true });
    else if (offset)
      listRef.current?.scrollToOffset({ offset, animated: true });
  };

  const listRef = useRef<FlatList>(null);

  const openReportSheets = useCallback((messageId: string) => {
    setCurrMessageId(messageId);
    reportProfileRef.current?.setL1ReasonFromTitle(
      'Why are you reporting this message?'
    );
  }, []);

  useEffect(() => {
    updateLastReadTime();
  }, [updateLastReadTime, data]);

  const onPressVerification = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: {
        flow: 'community_nudge',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        scrollToSection: 'verify',
      },
    });
  };

  const userId = userDetails?.userId ?? 0;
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

  const findMessage = useCallback((messageId: string) => {
    return messagesRef.current.find((msg) => msg.messageId === messageId);
  }, []);

  const findParentMessage = useCallback(
    async (parentMessageId: string): Promise<Message | null> => {
      // Check if the parent message is in the current messages
      const parentMessage = findMessage(parentMessageId);

      if (parentMessage) return parentMessage;

      // If not found, try fetching more messages
      if (hasNextPage) {
        await fetchNextPage();
        return findParentMessage(parentMessageId);
      }

      // If we've fetched all messages and still haven't found it, return null
      return null;
    },
    [findMessage, hasNextPage, fetchNextPage]
  );
  const [isSearchingParentMessage, setIsSearchingParentMessage] =
    useState(false);
  const scrollToMessage = useCallback((messageId: string) => {
    const messageIndex = messagesRef.current.findIndex(
      (msg) => msg.messageId === messageId
    );

    if (messageIndex !== -1) {
      setHighlightIndex(messageIndex);
      listRef.current?.scrollToIndex({ index: messageIndex, animated: true });
    }
  }, []);

  const onPressReply = useCallback(
    async (parentMessageId: string) => {
      if (isSearchingParentMessage) return;

      setIsSearchingParentMessage(true);
      try {
        // First, check if the parent message is already visible
        if (messagesRef.current.length === 0) {
          await Promise.resolve(() => setTimeout(() => {}, 2000));
        }
        if (
          messagesRef.current
            .map((item) => item.messageId)
            .includes(parentMessageId)
        ) {
          scrollToMessage(parentMessageId);
        } else {
          // If not visible, try to find the parent message
          const parentMessage = await findParentMessage(parentMessageId);

          if (parentMessage) {
            scrollToMessage(parentMessageId);
          }
        }
      } catch (error) {
        console.error('Error finding parent message:', error);
        Alert.alert(
          'Error',
          'An error occurred while trying to find the message.'
        );
      } finally {
        setIsSearchingParentMessage(false);
      }
    },
    [isSearchingParentMessage, scrollToMessage, findParentMessage]
  );
  useEffect(() => {
    if (initialMessageId) {
      onPressReply(initialMessageId);
    }
  }, [initialMessageId, onPressReply, scrollToMessage]);

  const [highlightIndex, setHighlightIndex] = useState(-1);
  // const highlightIndex = -1;
  const pressReply = useCallback(
    (parentMessageId: string) => {
      onPressReply(parentMessageId);
    },
    [onPressReply]
  );

  const calculateMessageStyles = useCallback(
    (senderId, type, index: number): ViewStyle => {
      const messageWrapperStyle: ViewStyle = {
        width: '100%',
        // transform: [{ scaleY: -1 }],
        backgroundColor:
          index === highlightIndex
            ? colors.primary.blueShadesBlue_4 + convertBase100ToHex(12)
            : colors.common.transparent,
        paddingLeft: ![
          'askAQuestion',
          'matchCompatibility',
          'dateStamp',
          'bffMatch',
        ].includes(type)
          ? senderId != userId
            ? 12
            : 0
          : 0,
        paddingRight: ![
          'askAQuestion',
          'matchCompatibility',
          'dateStamp',
          'bffMatch',
        ].includes(type)
          ? senderId === userId
            ? 12
            : 0
          : 0,
        gap: 12,
        marginTop: 6,
      };
      return messageWrapperStyle;
    },
    [highlightIndex, userId]
  );

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const parentMessageId =
      item.type === 'mediaReply' || item.type === 'textReply'
        ? item.reply.messageId
        : '';

    const isDateStamp = item.type === 'dateStamp';
    const isNewDay =
      (index < messages.length &&
        !isDateStamp &&
        !getIsOnSameDay(item.createdAt, messages[index + 1]?.createdAt ?? 0)) ||
      item.type === 'matchCompatibility';

    const wrapperStyles = calculateMessageStyles(
      item.senderId,
      item.type,
      index
    );

    if (isNewDay) {
      <View style={wrapperStyles}>
        <MessageView
          avatarUrl={''}
          chatRoomId={chatroomId}
          chatroomIdentifier={chatroomIdentifier}
          isDeletedChatroom={false}
          otherUserName={''}
          selfUserId={userId}
          data={{
            type: 'dateStamp',
            time: item?.createdAt ?? 0,
          }}
          onClickAppAction={() => {}}
          onPressReply={() => pressReply(parentMessageId)}
          onReportProfile={openReportSheets}
          onRetry={async () => {}}
        />
        <MessageView
          isCommunityChat
          avatarUrl=""
          chatRoomId={chatroomId}
          chatroomIdentifier={chatroomIdentifier}
          data={item}
          isDeletedChatroom={false}
          otherUserName=""
          selfUserId={userId}
          onClickAppAction={() => {}}
          onPressReply={() => pressReply(parentMessageId)}
          onReportProfile={openReportSheets}
          onRetry={async () => {}}
        />
      </View>;
    }

    return (
      <View style={wrapperStyles}>
        <MessageView
          isCommunityChat
          avatarUrl=""
          chatRoomId={chatroomId}
          chatroomIdentifier={chatroomIdentifier}
          data={item}
          isDeletedChatroom={false}
          otherUserName=""
          selfUserId={userId}
          onClickAppAction={() => {}}
          onPressReply={() => pressReply(parentMessageId)}
          onReportProfile={openReportSheets}
          onRetry={async () => {}}
        />
      </View>
    );
  };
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

  return (
    <ScreenFrame>
      <View style={{ flex: 1 }}>
        <KeyboardAdjustableFrame>
          <FastImage
            source={require('@images/common/doodle-black.webp')}
            style={[StyleSheet.absoluteFillObject, { opacity: 0.04 }]}
          />
          {messages.length > 0 ? (
            <FlatList
              ref={listRef}
              inverted
              contentContainerStyle={styles.container}
              data={messages}
              initialNumToRender={messages.length}
              keyExtractor={keyExtractor}
              keyboardShouldPersistTaps="handled"
              maxToRenderPerBatch={30}
              renderItem={renderItem}
              // style={{ flex: 0 }}
              maintainVisibleContentPosition={{
                minIndexForVisible: 0,
                autoscrollToTopThreshold: 10,
              }}
              onMomentumScrollBegin={() => expandGestureSheet()}
              onScrollBeginDrag={() => expandGestureSheet()}
              onScroll={(event) => {
                if (
                  isclosetobottom({
                    contentoffset: event.nativeEvent.contentOffset,
                    contentsize: event.nativeEvent.contentSize,
                    layoutmeasurement: event.nativeEvent.layoutMeasurement,
                  })
                ) {
                  if (!isFetchingNextPage && hasNextPage) {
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
                if (
                  viewableItems.map((i) => i.index).includes(highlightIndex)
                ) {
                  setTimeout(() => {
                    setHighlightIndex(-1);
                  }, 1000);
                }
              }}
            />
          ) : (
            <View
              style={{
                flex: 1,
              }}
            />
          )}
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
                style={{ marginVertical: 4 }}
              />
            </View>
          </Show>
          <Show
            when={userDetails?.verificationState === 'VERIFIED'}
            fallback={
              <VerificationContainer
                onPressVerification={onPressVerification}
              />
            }
          >
            <Show
              fallback={<GuidelinesContainer />}
              when={userAppConfig?.communityGuidelinesAccepted ?? false}
            >
              <InputBox
                chatRoomId={chatroomId}
                chatroomIdentifier={chatroomIdentifier}
                presentEditSheet={presentEditSheet}
                onSendMessage={() => {
                  listRef.current?.scrollToOffset({
                    offset: 0,
                    animated: true,
                  });
                }}
              />
            </Show>
          </Show>
        </KeyboardAdjustableFrame>
      </View>
      <ReportProfileSheets
        ref={reportProfileRef}
        flow="message"
        reportProfile={(data) => onReportCallback(data, 'message')}
      />
    </ScreenFrame>
  );
};

export default ChatInterface;
