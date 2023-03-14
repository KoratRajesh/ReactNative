import { useRef } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import ReplyGestureDetector from '../ReplyGestureDetector';
import TimeTag from '../TimeTag';
import { Bubble, BubbleContent, BubbleReaction } from '../../../../components';
import { Show, StyledText } from '@components';

import { useReplyDetailsDispatcher } from '../../../../providers';

import styles from './styles';

import type { Props, UserSentMessageProps } from './types';
import type { NavigationProp } from '../../types';
import MemeDrop from '../MemeDropMessage/MemeDrop';
import AskAQuestion from '../AskAQuestionMessage/AskAQuestion';

const Message = ({ data, ...props }: Props) => {
  // TODO: Handle other type cases.
  switch (data.type) {
    case 'dateStamp':
      return <TimeTag timestamp={data.time} />;
    case 'media':
    case 'mediaReply':
    case 'text':
    case 'textReply':
      return <UserSentMessage message={data} {...props} />;
    case 'memeDrop':
      return (
        <MemeDrop
          descriptionMeta={data.content[0].caption}
          imageUrl={data.content[0].url}
        />
      );
    case 'askAQuestion':
      return (
        <AskAQuestion
          data={data.content}
          otherUserData={props.otherUserDetails}
          selfUserData={props.selfUserDetails}
        />
      );
    default:
      // TODO: Remove this when other types are added.
      return <StyledText>{data.type}</StyledText>;
  }
};

const UserSentMessage = ({
  chatRoomId,
  message,
  otherUserName,
  selfUserId,
  selfUserName,
}: UserSentMessageProps) => {
  const isSentBySelf = message.senderId === selfUserId;
  const messageBubbleRef = useRef<View>(null);

  const hasReaction = message.reactions.length > 0;
  const reactionId = hasReaction ? message.reactions[0].reactionId : null;

  const navigation = useNavigation<NavigationProp>();
  const longPressHandler = () => {
    setTimeout(() => {
      if (messageBubbleRef.current) {
        messageBubbleRef.current.measure((_, __, ___, ____, pageX, pageY) => {
          navigation.navigate('SelectedChatMessage', {
            chatRoomId,
            message,
            otherUserName,
            coordinates: {
              pageX,
              pageY,
            },
            selfName: selfUserName,
          });
        });
      }
    }, 0);
  };

  const dispatchReply = useReplyDetailsDispatcher();
  const setReply = () => {
    const isSentBySelf = message.senderId === selfUserId;
    dispatchReply({
      message,
      senderName: isSentBySelf ? selfUserName : otherUserName,
      type: 'setReply',
    });
  };

  return (
    <ReplyGestureDetector
      style={{
        ...styles.wrapper,
        ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
      }}
      onLongPress={longPressHandler}
      onSwipe={setReply}
    >
      <View ref={messageBubbleRef}>
        <Bubble isSentBySelf={message.senderId === selfUserId}>
          <BubbleContent
            message={message}
            otherUserName={otherUserName}
            selfId={selfUserId}
            selfName={selfUserName}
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
            <BubbleReaction
              canUnreact={!isSentBySelf}
              chatRoomId={chatRoomId}
              messageId={message.messageId}
              reactionId={reactionId!}
            />
          </View>
        </Show>
      </View>
    </ReplyGestureDetector>
  );
};

export default Message;
