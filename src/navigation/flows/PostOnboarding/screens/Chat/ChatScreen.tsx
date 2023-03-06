import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';

import { ScreenFrame, Show } from '@components';
import { InputBox, Message, PageHeader } from './components';

import { useBothUserDetails } from './hooks';
import { useChatMessagesQuery, useKeyboardInsets } from '@hooks';

import { getMessageType } from './utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { KeyboardAdjustableFrameProps, Props } from './types';

// TODO: Handle case of archived/deleted chatrooms.
const ChatScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;

  const { selfData, otherUserData } = useBothUserDetails(chatRoomId);
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';

  const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
    chatRoomId,
  });
  const messagesList = data?.pages.flat(1) ?? [];

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <PageHeader
            avatarUrl={avatarUrl}
            name={name}
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <KeyboardAdjustableFrame style={styles.keyboardFrame}>
          {/**
           * TODO: Evaluate estimated item size. Current value is from list with 2
           * messages
           */}
          <FlashList
            inverted
            contentContainerStyle={styles.list}
            data={messagesList}
            estimatedItemSize={40}
            getItemType={getMessageType}
            initialScrollIndex={0}
            ListFooterComponent={() => {
              const isLastMessageVisible =
                messagesList.length === 0 && !!lastMessage;

              return (
                <Show when={isFetching}>
                  <View>
                    <ActivityIndicator
                      color={colors.vampireBlack}
                      style={styles.spinnerWrapper}
                    />
                    <Show when={isLastMessageVisible}>
                      <Message
                        data={lastMessage!}
                        otherUserName={name}
                        selfUserId={selfData?.userId ?? -1}
                        selfUserName={selfData?.firstName ?? ''}
                      />
                    </Show>
                  </View>
                </Show>
              );
            }}
            renderItem={({ item }) => {
              return (
                <Message
                  data={item}
                  otherUserName={name}
                  selfUserId={selfData?.userId ?? -1}
                  selfUserName={selfData?.firstName ?? ''}
                />
              );
            }}
            onEndReached={fetchNextPage}
          />
          <InputBox
            chatRoomId={chatRoomId}
            selfUserId={selfData?.userId ?? -1}
          />
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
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
  const noKeyboardBottomOffset = Math.max(dimensions[5], bottom);

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        0,
        height.value - noKeyboardBottomOffset + dimensions[2]
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};

export default ChatScreen;
