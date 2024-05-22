import { useCallback, useRef } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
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
import { Message as ChatMessage, UserSentMessage as UMessage } from '@types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InfiniteData } from '@tanstack/react-query';
import { updateMessageInPages } from '@hooks/chatData/utils';
import { addOrUpdateMessageToRealm } from '@db';
import { useRealm } from '@realm/react';

const Message = ({
  data,
  otherUserName,
  avatarUrl,
  selfUserId,
  focusInput,
  isDeletedChatroom,
  scrollToBottom,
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
    case 'clickableLink':
      return (
        <UserSentMessageWithGesture
          focusInput={focusInput}
          message={data}
          scrollToBottom={scrollToBottom}
          selfUserId={selfUserId}
          {...props}
          isDeletedChatroom={isDeletedChatroom}
          otherUserName={otherUserName}
          onGenerateLinkPreview={() => {
            console.log('link');
          }}
        />
      );
    case 'bffMatch':
      return (
        <LinearGradient
          colors={['#437DA3', '#296A7E', '#164151']}
          style={{
            backgroundColor: colors.common.black,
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
              color: colors.common.white,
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
          <View style={styles.matchUserActionWrapper}>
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
            focusInput={focusInput}
            isDeletedChatroom={isDeletedChatroom}
            matchProfilePhoto={avatarUrl}
            message={data}
            scrollToBottom={scrollToBottom}
            selfUserId={selfUserId}
            {...props}
            otherUserName={otherUserName}
            onGenerateLinkPreview={() => {
              console.log('link');
            }}
          />
        );
      }
    case 'matchCompatibility':
      return (
        <HumorMatchCard
          humorScore={data.meta.matchCompatibilityCard.humorMatchPercentage}
          matchID={0}
          matchName={otherUserName}
          matchProfilePhoto={avatarUrl}
          povDetails={data.meta.matchCompatibilityCard.pov}
          screen="chat"
          variant="blue"
          version={data.meta.matchCompatibilityCard.version}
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
  onClickAppAction,
  matchProfilePhoto,
  focusInput,
  scrollToBottom,
}: UserSentMessageWithGestureProps) => {
  const navigation = useNavigation<NavigationProp>();
  const messageBubbleRef = useRef<View>(null);
  const { mutateAsync } = useSendMessageMutation();
  const queryClient = useQueryClient();
  const realm = useRealm();
  const longPressHandler = useCallback(() => {
    Keyboard.dismiss();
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
    }, 300);
  }, [chatRoomId, message, navigation, otherUserName]);

  const onGenerateLinkPreview = useCallback(
    (message: UMessage) => {
      queryClient.setQueryData<InfiniteData<ChatMessage[]>>(
        QueryKeyGenerator.ChatMessages(chatRoomId),
        (data) => {
          if (!data) {
            return;
          }
          const updatedPages = updateMessageInPages(message, data.pages);
          return { ...data, pages: updatedPages };
        }
      );

      addOrUpdateMessageToRealm({
        realm,
        message: {
          chatMessage: JSON.stringify(message),
          chatroomId: chatRoomId,
          createdAt: message.createdAt,
          messageId: message.messageId,
          status: 'sent',
          type: message.type,
          updatedAt: message.updatedAt,
        },
      });
    },
    [chatRoomId, queryClient, realm]
  );

  const isSentBySelf = message.senderId === selfUserId;
  const dispatchReply = useReplyDetailsDispatcher();

  const onRetry = useCallback(async () => {
    await mutateAsync({
      chatRoomId: chatRoomId,
      message: message,
      isRetry: true,
    });
  }, [chatRoomId, message, mutateAsync]);

  const setReply = useCallback(() => {
    if (scrollToBottom) {
      scrollToBottom();
    }
    if (focusInput) {
      focusInput();
    }

    dispatchReply({
      message,
      senderName: isSentBySelf ? 'You' : otherUserName,
      type: 'setReply',
    });
  }, [
    scrollToBottom,
    focusInput,
    dispatchReply,
    message,
    isSentBySelf,
    otherUserName,
  ]);

  const onLongPress = isDeletedChatroom
    ? () => console.log('deleted chatroom')
    : longPressHandler;
  const onSwipe = isDeletedChatroom
    ? () => console.log('deleted chatroom')
    : setReply;

  const wrapperStyle = {
    ...styles.wrapper,
    ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
    marginBottom: message.reactions.length > 0 ? 4 : 0,
  };

  return (
    <ChatGestureDetector
      style={wrapperStyle}
      onLongPress={onLongPress}
      onSwipe={onSwipe}
    >
      <UserSentMessage
        ref={messageBubbleRef}
        matchProfilePhoto={matchProfilePhoto}
        message={message}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
        onClickAppAction={onClickAppAction}
        onGenerateLinkPreview={onGenerateLinkPreview}
        onRetry={onRetry}
      />
    </ChatGestureDetector>
  );
};

export default Message;
