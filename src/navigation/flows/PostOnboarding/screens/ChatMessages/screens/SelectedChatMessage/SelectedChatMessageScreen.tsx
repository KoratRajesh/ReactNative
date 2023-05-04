import { Dimensions, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { BlurView, Show } from '@components';
import {
  DeleteMenuOption,
  ReplyMenuOption,
  ToggleLikeMenuOption,
} from './components';
import { Bubble, BubbleContent } from '../../components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { Reaction } from '@types';

const SelectedChatMessageScreen = ({ navigation, route }: Props) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { chatRoomId, message, otherUserName, selfName, coordinates } =
    route.params;

  const isSentBySelf = message.senderId === userId;
  const senderName = isSentBySelf ? selfName : otherUserName;
  const messageWrapperStyle = {
    top: coordinates.pageY,
    left: coordinates.pageX,
  };

  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  let isLikedMessage = false;
  let reactionId: Reaction['reactionId'] | null = null;
  if (!isSentBySelf) {
    message.reactions.forEach((reaction) => {
      isLikedMessage = reaction.sender === userId;
      if (isLikedMessage) {
        reactionId = reaction.reactionId;
      }
    });
  }

  const screenHeight = Dimensions.get('screen').height;
  const menuStyle = useAnimatedStyle(() => {
    const isInsideTopArea = coordinates.pageY < screenHeight * 0.3;

    return {
      bottom: !isInsideTopArea ? '100%' : undefined,
      right: isSentBySelf ? 0 : undefined,
      top: isInsideTopArea ? '100%' : undefined,
      transform: [{ translateY: dimensions[2] * (isInsideTopArea ? 1 : -1) }],
    };
  });

  return (
    <Pressable style={styles.wrapper} onPress={dismissScreen}>
      <BlurView>
        <View
          style={[
            styles.messageWrapper,
            isSentBySelf
              ? styles.selfUserMessageWrapper
              : styles.otherUserMessageWrapper,
            messageWrapperStyle,
          ]}
        >
          <Bubble isSentBySelf={isSentBySelf}>
            <BubbleContent
              message={message}
              otherUserName={otherUserName}
              selfId={userId}
              selfName={selfName}
            />
          </Bubble>

          <Animated.View style={[styles.menu, menuStyle]}>
            <Show
              when={isSentBySelf}
              fallback={
                <ToggleLikeMenuOption
                  chatRoomId={chatRoomId}
                  isLiked={isLikedMessage}
                  messageId={message.messageId}
                  reactionId={reactionId}
                  onToggle={dismissScreen}
                />
              }
            >
              <DeleteMenuOption
                chatRoomId={chatRoomId}
                messageId={message.messageId}
                onDelete={dismissScreen}
              />
            </Show>
            <View style={styles.divider} />
            <ReplyMenuOption
              message={message}
              messageSenderName={senderName}
              onReply={dismissScreen}
            />
          </Animated.View>
        </View>
      </BlurView>
    </Pressable>
  );
};

export default SelectedChatMessageScreen;
