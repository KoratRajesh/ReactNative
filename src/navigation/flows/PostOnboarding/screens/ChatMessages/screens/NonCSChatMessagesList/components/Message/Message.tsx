import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { HumorMatchCard } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { LinearGradient } from 'expo-linear-gradient';
import { useSendMessageMutation } from '@hooks';

const Message = ({
  data,
  otherUserName,
  avatarUrl,
  selfUserId,
  isDeletedChatroom,
  onRetry,
  ...props
}: Props) => {
  // TODO: Handle other type cases.
  switch (data.type) {
    case 'dateStamp':
      return <TimeTag timestamp={data.time} />;
    case 'media':
    case 'mediaReply':
    case 'text':
    case 'textReply':
      return (
        <UserSentMessageWithGesture
          message={data}
          selfUserId={selfUserId}
          {...props}
          isDeletedChatroom={isDeletedChatroom}
          otherUserName={otherUserName}
          onRetry={onRetry}
        />
      );
    case 'bffMatch':
      return (
        <LinearGradient
          colors={['#437DA3', '#296A7E', '#164151']}
          style={{
            backgroundColor: colors.black,
            aspectRatio: 4,
            width: '100%',
            borderRadius: 16,
            alignItems: 'center',
          }}
        >
          <FastImage
            source={require('@images/chat-screen/bffCardBg.webp')}
            style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
          />
          <StyledText
            style={{
              color: colors.white,
              textAlign: 'center',
              top: '25%',
              marginHorizontal: 16,
            }}
          >
            {data.meta.bffMatchCard.text}
          </StyledText>
        </LinearGradient>
      );
    case 'matchUserAction':
      if (data.meta.matchUserActions.isSuperliked) {
        const textToRender =
          data.senderId !== selfUserId
            ? `${otherUserName} Supervibed with you`
            : `You Supervibed with ${otherUserName}`;
        return (
          <View
            style={{
              alignItems: 'center',
              backgroundColor: colors.blueL5,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 12,
              flexDirection: 'row',
              gap: 8,
              marginTop: 20,
            }}
          >
            <FastImage
              source={require('@images/user-profile/SuperlikeCircle.webp')}
              style={{ aspectRatio: 1, height: 28 }}
            />
            <StyledText>{textToRender}</StyledText>
          </View>
        );
      } else {
        return (
          <UserSentMessageWithGesture
            isDeletedChatroom={isDeletedChatroom}
            message={data}
            selfUserId={selfUserId}
            {...props}
            otherUserName={otherUserName}
            onRetry={onRetry}
          />
        );
      }
    case 'matchCompatibility':
      return (
        <HumorMatchCard
          matchID={0}
          matchName={otherUserName}
          matchProfilePhoto={avatarUrl}
          povDetails={data.meta.matchCompatibilityCard.pov}
          screen="chat"
          showRive={false}
          variant="blue"
          humorScore={parseInt(
            data.meta.matchCompatibilityCard.humorMatchPercentage
          )}
          openUgcSheet={() => {
            console.log('open ugc sheet');
          }}
          povAnimationComplete={() => {
            console.log('pov animation complete');
          }}
          setShowRive={() => {
            console.log('set show rive');
          }}
          onSnapToItem={(number) => {
            console.log(number);
          }}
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
  isDeletedChatroom,
}: UserSentMessageWithGestureProps) => {
  const navigation = useNavigation<NavigationProp>();
  const messageBubbleRef = useRef<View>(null);
  const { mutate } = useSendMessageMutation();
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
      onLongPress={
        isDeletedChatroom ?? false
          ? () => {
              console.log('deleted chatroom');
            }
          : longPressHandler
      }
      onSwipe={
        isDeletedChatroom ?? false
          ? () => {
              console.log('deleted chatroom');
            }
          : setReply
      }
    >
      <UserSentMessage
        ref={messageBubbleRef}
        message={message}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
        onRetry={() => {
          mutate({
            chatRoomId: chatRoomId,
            message: message,
            isRetry: true,
          });
        }}
      />
    </ChatGestureDetector>
  );
};

export default Message;
