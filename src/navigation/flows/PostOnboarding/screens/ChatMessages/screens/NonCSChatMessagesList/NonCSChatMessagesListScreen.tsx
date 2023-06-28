import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuHorizontalIcon, ScreenFrame, TopNavIconButton } from '@components';
import { InputBox, MessageList } from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useBothUserDetails } from './hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MIN_BOTTOM_PADDING = dimensions[5];

// TODO: Handle case of archived/deleted chatrooms.
const NonCSChatMessagesListScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;

  const { selfData, otherUserData } = useBothUserDetails(chatRoomId);
  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePhotoUrl ?? '';

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToMatchProfileScreen = () => {
    if (otherUserData) {
      navigation.navigate('MatchProfile', {
        chatRoomId,
        userId: otherUserData.userId,
      });
    }
  };

  return (
    <ScreenFrame>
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
            otherUserDetails={otherUserData}
            selfId={selfUserId}
          />
          <InputBox chatRoomId={chatRoomId} selfUserId={selfUserId} />
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default NonCSChatMessagesListScreen;
