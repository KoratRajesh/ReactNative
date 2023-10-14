import { forwardRef } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Bubble from '../Bubble';
import BubbleContent from '../BubbleContent';
import BubbleReaction from '../BubbleReaction';
import { Show } from '@components';

import styles from './styles';

import type { NavigationProp, Props } from './types';
import FastImage from 'react-native-fast-image';

const UserSentMessage = forwardRef<View, Props>(
  ({ message, otherUserName, selfUserId, onRetry }, ref) => {
    const isSentBySelf = message.senderId === selfUserId;

    const hasReaction = message.reactions.length > 0;

    const navigation = useNavigation<NavigationProp>();

    const navigateToMediaScreen = () => {
      if (typeof message.content !== 'string') {
        const messageContent = message.content[0];
        if (
          messageContent.type === 'image' ||
          messageContent.type === 'video'
        ) {
          navigation.navigate('MessageMedia', { media: messageContent });
        }
      }
    };

    return (
      <Pressable ref={ref} onPress={navigateToMediaScreen}>
        <Bubble isSentBySelf={message.senderId === selfUserId}>
          <BubbleContent
            message={message}
            otherUserName={otherUserName}
            selfId={selfUserId}
          />
        </Bubble>

        <Show when={hasReaction}>
          <View
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <BubbleReaction userSent={isSentBySelf} />
          </View>
        </Show>
        <Show when={message.sendStatus === 'failed'}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
            onPress={onRetry}
          >
            <FastImage
              source={require('@images/chat-screen/retry-send.webp')}
              style={{
                height: 20,
                width: 20,
              }}
            />
          </Pressable>
        </Show>
      </Pressable>
    );
  }
);

export default UserSentMessage;
