import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { BottomSheetProvider, ScreenFrame } from '@components';
import { InputBox, MessageList, PageHeader } from './components';

import { useBothUserDetails } from './hooks';
import { useKeyboardInsets } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { KeyboardAdjustableFrameProps, Props } from './types';

const MIN_BOTTOM_PADDING = dimensions[5];

// TODO: Handle case of archived/deleted chatrooms.
const ChatMessagesScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;

  const { selfData, otherUserData } = useBothUserDetails(chatRoomId);
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';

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
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <PageHeader
              avatarUrl={avatarUrl}
              name={name}
              onBackPress={navigateToPrevScreen}
              onProfilePress={navigateToMatchProfileScreen}
            />
          </View>
          <KeyboardAdjustableFrame style={styles.keyboardFrame}>
            <MessageList
              chatRoomId={chatRoomId}
              lastMessage={lastMessage}
              otherUserDetails={otherUserData}
              selfDetails={selfData}
            />
            <InputBox
              chatRoomId={chatRoomId}
              selfUserId={selfData?.userId ?? -1}
            />
          </KeyboardAdjustableFrame>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

const KeyboardAdjustableFrame = ({
  children,
  style,
}: KeyboardAdjustableFrameProps) => {
  const { height } = useKeyboardInsets();

  /**
   * This block tightly couples the component to this screen. If this component is planned
   * for re-use, kindly remove this block and adjust the `paddingBottom` in styles to only
   * use `height` shared value.
   */
  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        0,
        height.value - noKeyboardBottomOffset + MIN_BOTTOM_PADDING
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};

export default ChatMessagesScreen;
