import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuHorizontalIcon, ScreenFrame, TopNavIconButton } from '@components';
import { InputBox, MessageList } from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useBothUserDetails } from './hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { ChatRoomUser } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUpdateLastReadTimeMutation } from '@hooks';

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

  return (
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
    </ScreenFrame>
  );
};

export default NonCSChatMessagesListScreen;
