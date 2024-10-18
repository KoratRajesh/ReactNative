import * as Haptics from 'expo-haptics';

import { FlatList, StyleSheet, View, ViewStyle } from 'react-native';
import { Message, UserSentMessage } from '@types';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { ScreenFrame, Show } from '@components';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useCommunityMessagesQuery,
  useReportCommunityChat,
  useUserDetailsQuery,
} from '@hooks';

import { CommunityChatNavProp } from '../../types';
import FastImage from 'react-native-fast-image';
import InputBox from '../InputBox';
import { KeyboardAdjustableFrame } from '../../../../components';
import { MessageView } from '../../../NonCSChatMessagesList/components';
import { Props } from './types';
import { ReportProfileSheets } from '@navigation/flows/Common';
import Toast from 'react-native-toast-message';
import { VerificationContainer } from './components';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';

const ChatInterface = ({
  chatroomId,
  chatroomIdentifier,
  presentEditSheet,
  expandGestureSheet,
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

  const { data, isFetching, hasNextPage, fetchNextPage } =
    useCommunityMessagesQuery({ chatroomId });

  const messages = data ? data.pages.flat(1) : [];

  const onReportCallback = async (
    data: ReportFnProps,
    flow: 'profile' | 'message'
  ) => {
    const currentMessage = messages.find(
      (item) => item.messageId === currMessageId
    );
    if (!currentMessage) return;
    const reportedFromFlow = flow === 'message' ? 'chat_message' : 'chat';
    await mutate({
      payload: {
        community_identifier: chatroomIdentifier,
        message_content: currentMessage.content ?? '',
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
    if (userDetails?.verificationState === 'NA') {
      navigation.navigate('ProfileVerification', {
        screen: 'PoseVerificationInstructions',
      });
    } else {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    }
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
  // const [highlightIndex, setHighlightIndex] = useState(-1);
  const highlightIndex = -1;
  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const isDateStamp = item.type === 'dateStamp';
    const isNewDay =
      (index < messages.length &&
        !isDateStamp &&
        !getIsOnSameDay(item.createdAt, messages[index + 1]?.createdAt ?? 0)) ||
      item.type === 'matchCompatibility';
    const messageWrapperStyle: ViewStyle = {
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
      ].includes(item.type)
        ? item.senderId != userId
          ? 12
          : 0
        : 0,
      paddingRight: ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(item.type)
        ? item.senderId === userId
          ? 12
          : 0
        : 0,
      gap: 12,
      marginTop: 12,
    };

    if (isNewDay) {
      <View style={messageWrapperStyle}>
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
          onPressReply={() => {}}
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
          onPressReply={() => {}}
          onReportProfile={openReportSheets}
          onRetry={async () => {}}
        />
      </View>;
    }

    return (
      <View style={messageWrapperStyle}>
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
          onPressReply={() => {}}
          onReportProfile={openReportSheets}
          onRetry={async () => {}}
        />
      </View>
    );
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
              inverted
              data={messages}
              renderItem={renderItem}
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: 'flex-end',
                paddingBottom: 0,
                paddingTop: dimensions[3],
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
                  if (!isFetching && hasNextPage) {
                    fetchNextPage();
                  }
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
          <Show
            when={userDetails?.verificationState === 'VERIFIED'}
            fallback={
              <VerificationContainer
                onPressVerification={onPressVerification}
              />
            }
          >
            <InputBox
              chatRoomId={chatroomId}
              chatroomIdentifier={chatroomIdentifier}
              presentEditSheet={presentEditSheet}
            />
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
