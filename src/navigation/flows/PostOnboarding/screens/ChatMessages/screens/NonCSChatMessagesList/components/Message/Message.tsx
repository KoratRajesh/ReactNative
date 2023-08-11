import { useRef } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  ChatGestureDetector,
  TimeTag,
  UserSentMessage,
} from '../../../../components';
import { StyledText } from '@components';

import { useReplyDetailsDispatcher } from '../../../../providers';

import styles from './styles';

import type {
  NavigationProp,
  Props,
  UserSentMessageWithGestureProps,
} from './types';
import { HumorMatchCard } from '@navigation/flows/PostOnboarding/screens/MatchProfile/components';

const Message = ({ data, otherUserName, avatarUrl, ...props }: Props) => {
  // TODO: Handle other type cases.
  switch (data.type) {
    case 'dateStamp':
      return <TimeTag timestamp={data.time} />;
    case 'media':
    case 'mediaReply':
    case 'text':
    case 'textReply':
    case 'matchUserAction':
      return (
        <UserSentMessageWithGesture
          message={data}
          {...props}
          otherUserName={otherUserName}
        />
      );
    case 'matchCompatibility':
      return (
        <HumorMatchCard
          matchID={123}
          matchName={otherUserName}
          matchProfilePhoto={avatarUrl}
          povDetails={data.meta.matchCompatibilityCard.pov}
          variant="blue"
          humorScore={parseInt(
            data.meta.matchCompatibilityCard.humorMatchPercentage
          )}
        />
      );

    default:
      // TODO: Remove this when other types are added.
      return <StyledText>{data.type}</StyledText>;
  }
};

const UserSentMessageWithGesture = ({
  chatRoomId,
  message,
  otherUserName,
  selfUserId,
}: UserSentMessageWithGestureProps) => {
  const navigation = useNavigation<NavigationProp>();
  const messageBubbleRef = useRef<View>(null);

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
          });
        });
      }
    }, 0);
  };

  const isSentBySelf = message.senderId === selfUserId;
  const dispatchReply = useReplyDetailsDispatcher();
  const setReply = () => {
    dispatchReply({
      message,
      senderName: isSentBySelf ? 'You' : otherUserName,
      type: 'setReply',
    });
  };

  return (
    <ChatGestureDetector
      style={{
        ...styles.wrapper,
        ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
        ...{
          marginBottom: message.reactions.length > 0 ? 4 : 0,
        },
      }}
      onLongPress={longPressHandler}
      onSwipe={setReply}
    >
      <UserSentMessage
        ref={messageBubbleRef}
        message={message}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
      />
    </ChatGestureDetector>
  );
};

export default Message;
