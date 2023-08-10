import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  MenuHorizontalIcon,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import {
  InputBox,
  MessageList,
  ReportOptionsSheetContent,
  UnmatchBottomSheetContent,
} from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useBothUserDetails } from './hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { ChatRoomUser } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useArchiveChatRoomMutation,
  useBlockUserMutation,
  useChatRoomDetailsQuery,
  useUpdateLastReadTimeMutation,
} from '@hooks';
import { BottomMenuSheetContent } from './components';
import { useRef } from 'react';
import Toast from 'react-native-toast-message';

const MIN_BOTTOM_PADDING = dimensions[5];

// TODO: Handle case of archived/deleted chatrooms.
const NonCSChatMessagesListScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };
  const { mutate } = useUpdateLastReadTimeMutation();
  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;
  const bottomMenuSheetRef = useRef<BottomMenuSheetRef>(null);
  const unmatchSheetRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);

  const { mutateAsync: unmatchMutate } = useBlockUserMutation();

  const { mutate: archiveMutate } = useArchiveChatRoomMutation();

  const { data } = useChatRoomDetailsQuery({ roomId: chatRoomId });

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const otherChatroomUser = userList?.filter(
    (user) => user.userId !== selfData?.userId
  ) as ChatRoomUser[];
  const otherUserData =
    otherChatroomUser && otherChatroomUser.length > 0
      ? otherChatroomUser[0]
      : null;
  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';

  const navigateToPrevScreen = () => {
    mutate({
      chatRoomId: chatRoomId,
      isCustomerSupport: false,
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const type = data?.type;
  const isArchived = data?.archived?.includes(selfUserId) ?? false;
  const chatroomType = isArchived
    ? 'archived'
    : type === 'MATCH' || type === 'OUTREACH'
    ? 'matchesAndOutreach'
    : 'friends';

  const roomType = data?.lastMessageDetails != null ? 'nonEmpty' : 'empty';

  const onPressArchive = () => {
    bottomMenuSheetRef.current?.close();
    archiveMutate({
      chatRoomId: chatRoomId,
      chatRoomType: chatroomType,
    });
    Toast.show({
      type: 'successToast',
      text1: 'Chat archived',
      text2: 'You can find it in the Archived chats section',
    });
    // if (navigation.canGoBack()) {
    //   navigation.goBack();
    // }
  };
  const onPressReport = () => {
    bottomMenuSheetRef.current?.close();
    reportOptionsRef.current?.present();
  };
  const onPressUnmatch = () => {
    bottomMenuSheetRef.current?.close();
    unmatchSheetRef.current?.present();
  };

  const onUnmatch = async () => {
    const result = await unmatchMutate({
      chatroomId: chatRoomId,
      chatroomType: chatroomType,
      userId: otherUserData?.userId ?? -1,
      isReport: false,
      roomType: roomType,
    });

    bottomMenuSheetRef.current?.close();
    unmatchSheetRef.current?.close();
    console.log(result);
    Toast.show({
      type: 'successToast',
      text1: `You unmatched ${otherUserData?.firstName ?? ''}`,
      text2: `You won't see this user again`,
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToMatchProfileScreen = () => {
    if (otherUserData) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Tap on Profile',
        properties: { otherUserId: otherUserData.userId },
      });
      navigation.navigate('MatchProfile', {
        chatRoomId,
        userId: otherUserData.userId,
      });
    }
  };

  const onReportCallback = async (reason) => {
    const result = await unmatchMutate({
      chatroomId: chatRoomId,
      chatroomType: chatroomType,
      userId: otherUserData?.userId ?? -1,
      isReport: true,
      roomType: roomType,
      reportReason: reason,
    });

    console.log(result);
    bottomMenuSheetRef.current?.close();
    reportOptionsRef.current?.close();
    Toast.show({
      type: 'successToast',
      text1: `You reported ${otherUserData?.firstName ?? ''}`,
      text2: `We will review this profile`,
    });
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 1000);
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame shouldCloseKeyboard={false}>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <MessagesPageHeader
              avatarUrl={avatarUrl}
              name={name}
              rightButton={
                <TopNavIconButton
                  icon={<MenuHorizontalIcon size={dimensions[4]} />}
                  size="md"
                  onPress={() => bottomMenuSheetRef.current?.present()}
                />
              }
              onBackPress={navigateToPrevScreen}
              onProfilePress={navigateToMatchProfileScreen}
            />
          </View>
          <KeyboardAdjustableFrame style={styles.keyboardFrame}>
            <MessageList
              chatRoomId={chatRoomId}
              lastMessage={lastMessage}
              otherUserName={otherUserData?.firstName ?? ''}
              selfId={selfUserId}
            />
            <InputBox chatRoomId={chatRoomId} selfUserId={selfUserId} />
          </KeyboardAdjustableFrame>
        </View>
        <BottomMenuSheet ref={bottomMenuSheetRef}>
          <BottomMenuSheetContent
            isArchived={data?.archived?.includes(selfUserId) ?? false}
            onPressArchive={onPressArchive}
            onPressReport={onPressReport}
            onPressUnmatch={onPressUnmatch}
            onPressViewProfile={navigateToMatchProfileScreen}
          />
        </BottomMenuSheet>
        <BottomSheet ref={unmatchSheetRef}>
          <UnmatchBottomSheetContent onUnmatch={onUnmatch} />
        </BottomSheet>
        <BottomSheet ref={reportOptionsRef}>
          <ReportOptionsSheetContent onReport={onReportCallback} />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default NonCSChatMessagesListScreen;
