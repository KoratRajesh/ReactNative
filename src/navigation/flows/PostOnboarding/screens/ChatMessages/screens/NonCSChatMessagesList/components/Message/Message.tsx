// import { AnalyticsManager, EventEnum } from '@managers';
import {
  ChatGestureDetector,
  TimeTag,
  UserSentMessage,
} from '../../../../components';
import {
  Message as ChatMessage,
  DBMessage,
  MatchCompatibilityMessage,
  UserSentMessage as UMessage,
} from '@types';
import { Dimensions, Keyboard, StyleSheet, View } from 'react-native';
import type {
  NavigationProp,
  Props,
  UserSentMessageWithGestureProps,
} from './types';
import { addOrUpdateMessageToRealm, getRealmMessageById } from '@db';
import React, { useCallback, useRef } from 'react';
import {
  useSendAIBotMessageMutation,
  useSendMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import GiftMessage from '../GiftMessage';
import { InfiniteData } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import POVCard from '../POVCard';
import { QueryKeyGenerator } from '@utils';
import { Show, StyledText } from '@components';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import styles from './styles';
import { updateMessageInPages } from '@hooks/chatData/utils';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';
import { useReplyDetailsDispatcher } from '../../../../providers';

const Message = ({
  data,
  otherUserName,
  avatarUrl,
  selfUserId,
  isDeletedChatroom,
  onPressReply,
  isAIBotChatroom,
  onPressFeedback,
  chatRoomId,
  chatroomIdentifier,
  onReportProfile,
  isCommunityChat,
  usermatchType,
  rematchInfo,
  enableNewLongPressUi,
  _aiHelperCallback,
  readReceiptOption,
  ...props
}: Props) => {
  // const navigation = useNavigation<NavigationProp>();
  // TODO: Handle other type cases.
  switch (data.type) {
    case 'aiGiftNudge':
      return <GiftMessage content={data?.content?.text ?? ''} />;
    case 'dateStamp':
      return <TimeTag timestamp={data.time} />;
    case 'media':
    case 'mediaReply':
    case 'text':
    case 'textReply':
    case 'aiGift':
    case 'clickableLink':
    case 'povReply':
      return (
        <UserSentMessageWithGesture
          _aiHelperCallback={_aiHelperCallback}
          chatRoomId={chatRoomId}
          enableNewLongPressUi={enableNewLongPressUi}
          isBotChatroom={isAIBotChatroom}
          isCommunityChat={isCommunityChat}
          message={data}
          selfUserId={selfUserId}
          {...props}
          chatroomIdentifier={chatroomIdentifier}
          isDeletedChatroom={isDeletedChatroom}
          otherUserName={otherUserName}
          readReceiptOption={readReceiptOption}
          onPressFeedback={onPressFeedback}
          onPressReply={onPressReply}
          onReportProfile={onReportProfile}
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
            width: Dimensions.get('screen').width - 40,
            left: 20,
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
        // const textToRender =
        //   data.senderId !== selfUserId
        //     ? `${otherUserName} Supervibed with you`
        //     : `You Supervibed with ${otherUserName}`;
        return null;
        // <View style={styles.matchUserActionWrapper}>
        //   <FastImage
        //     source={require('@images/user-profile/SuperlikeCircle.webp')}
        //     style={{ aspectRatio: 1, height: 28 }}
        //   />
        //   <StyledText>{textToRender}</StyledText>
        // </View>
      } else {
        return (
          <UserSentMessageWithGesture
            _aiHelperCallback={_aiHelperCallback}
            chatRoomId={chatRoomId}
            chatroomIdentifier={chatroomIdentifier}
            enableNewLongPressUi={enableNewLongPressUi}
            isDeletedChatroom={isDeletedChatroom}
            matchProfilePhoto={avatarUrl}
            message={data}
            readReceiptOption={readReceiptOption}
            selfUserId={selfUserId}
            onReportProfile={onReportProfile}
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
        <View
        // onPress={() => {
        // AnalyticsManager.logEvent({
        //   eventName: 'POV V2 opened',
        //   eventType: EventEnum.Chatroom,
        //   properties: {
        //     chatroom_id: chatRoomId,
        //   },
        // });
        // navigation.navigate('ChatMessages', {
        //   screen: 'POVFullScreen',
        //   params: {
        //     data: data.meta.matchCompatibilityCard.pov,
        //     matchProfilePhoto: avatarUrl,
        //     version: data.meta.matchCompatibilityCard.version,
        //     initialIndex: -1,
        //     humorPercentage:
        //       data.meta.matchCompatibilityCard.humorMatchPercentage,
        //     povMessageId: data.messageId,
        //     replyEnabled: data.meta.matchCompatibilityCard.replyEnabled,
        //     chatroomId: chatRoomId,
        //   },
        // });
        // }}
        >
          <POVCard
            humorScore={data.meta.matchCompatibilityCard.humorMatchPercentage}
            matchID={0}
            matchName={otherUserName}
            matchProfilePhoto={avatarUrl}
            povDetails={data.meta.matchCompatibilityCard.pov}
            screen="chat"
            usermatchType={usermatchType}
            variant="blue"
            version={data.meta.matchCompatibilityCard.version}
            // onOpenFullScreen={(index) => {
            //   navigation.navigate('ChatMessages', {
            //     screen: 'POVFullScreen',
            //     params: {
            //       data: data.meta.matchCompatibilityCard.pov,
            //       matchProfilePhoto: avatarUrl,
            //       version: data.meta.matchCompatibilityCard.version,
            //       initialIndex: index ?? -1,
            //       humorPercentage:
            //         data.meta.matchCompatibilityCard.humorMatchPercentage,
            //       povMessageId: data.messageId,
            //       replyEnabled: data.meta.matchCompatibilityCard.replyEnabled,
            //       chatroomId: chatRoomId,
            //     },
            //   });
            // }}
          />
          <Show when={rematchInfo !== undefined}>
            <View style={styles.rematchInfo}>
              <FastImage
                source={require('@images/common/re-match.webp')}
                style={{ height: 20, aspectRatio: 1 }}
              />
              <StyledText variant="b2-m">{rematchInfo}</StyledText>
            </View>
          </Show>
        </View>
      );

    case 'csQueryInitiation':
      return (
        <View style={styles.csQueryInitiationWrapper}>
          <StyledText variant="b2-m">{data.content.text}</StyledText>
        </View>
      );

    default:
      // TODO: Remove this when other types are added.
      return <StyledText>{data.type}</StyledText>;
  }
};

const UserSentMessageWithGesture = ({
  chatRoomId,
  chatroomIdentifier,
  isBotChatroom,
  isDeletedChatroom,
  matchProfilePhoto,
  message,
  enableNewLongPressUi,
  onClickAppAction,
  onPressFeedback,
  onPressReply,
  onReportProfile,
  otherUserName,
  selfUserId,
  isCommunityChat,
  _aiHelperCallback,
  readReceiptOption,
}: UserSentMessageWithGestureProps) => {
  const navigation = useNavigation<NavigationProp>();
  const messageBubbleRef = useRef<View>(null);
  const { mutateAsync } = useSendMessageMutation();
  const { mutateAsync: aiBotMutate } = useSendAIBotMessageMutation();
  const queryClient = useQueryClient();
  const realm = useRealm();
  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });
  const longPressHandler = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.Chatroom,
    //   eventName: 'Long press on message',
    //   properties: {
    //     chatroomId: chatRoomId,
    //     messageId: message.messageId,
    //     senderId: message.senderId,
    //     isSentBySelf: message.senderId === selfUserId,
    //   },
    // });
    Keyboard.dismiss();
    setTimeout(() => {
      if (messageBubbleRef.current) {
        messageBubbleRef.current.measure(
          (_, __, width, height, pageX, pageY) => {
            navigation.navigate('SelectedChatMessage', {
              chatRoomId,
              message,
              enableNewLongPressUi,
              _aiHelperCallback,
              otherUserName,
              chatroomIdentifier,
              isAIBotChatroom: isBotChatroom,
              coordinates: {
                pageX,
                pageY,
              },
              height,
              onPressFeedback: isBotChatroom ? onPressFeedback : undefined,
              onReportProfile: onReportProfile,
              isCommunityChat,
              readReceiptOption,
            });
          }
        );
      }
    }, 300);
  }, [
    _aiHelperCallback,
    chatRoomId,
    chatroomIdentifier,
    enableNewLongPressUi,
    isBotChatroom,
    isCommunityChat,
    message,
    navigation,
    onPressFeedback,
    onReportProfile,
    otherUserName,
    readReceiptOption,
  ]);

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

  const onPressPOVReply = (messageId: string, index: number) => {
    const povMessage = getRealmMessageById({
      realm,
      messageId,
    }) as DBMessage;
    if (!povMessage) return;
    const povJson = JSON.parse(
      povMessage.chatMessage
    ) as MatchCompatibilityMessage;
    navigation.navigate('POVFullScreen', {
      data: povJson.meta.matchCompatibilityCard.pov,
      humorPercentage: povJson.meta.matchCompatibilityCard.humorMatchPercentage,
      matchProfilePhoto: matchProfilePhoto ?? '',
      povMessageId: messageId,
      version: povJson.meta.matchCompatibilityCard.version,
      initialIndex: index,
      replyEnabled: povJson.meta.matchCompatibilityCard.replyEnabled,
      chatroomId: chatRoomId,
    });
  };

  const onRetry = useCallback(async () => {
    if (
      message.sendStatus === 'sending' ||
      message.sendStatus === 'autoResending'
    ) {
      console.warn('Message is already being sent, retry prevented');
      return;
    }
    if (isBotChatroom) {
      await aiBotMutate({
        chatRoomId: chatRoomId,
        message: message,
        isRetry: true,
      });
    } else {
      mutateAsync({
        chatRoomId: chatRoomId,
        message: message,
        isRetry: true,
      });
    }
  }, [aiBotMutate, chatRoomId, isBotChatroom, message, mutateAsync]);

  const setReply = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.Chatroom,
    //   eventName: 'Swipe to reply',
    //   properties: {
    //     chatroomId: chatRoomId,
    //     messageId: message.messageId,
    //     senderId: message.senderId,
    //     isSentBySelf,
    //   },
    // });
    dispatchReply({
      message,
      senderName: isSentBySelf ? 'You' : otherUserName,
      type: 'setReply',
    });
  }, [message, dispatchReply, isSentBySelf, otherUserName]);

  const onLongPress = isDeletedChatroom
    ? () => console.log('deleted chatroom')
    : longPressHandler;

  const onSwipe = () => {
    if (isDeletedChatroom) {
      console.log('deleted chatroom');
      return;
    }

    if (isCommunityChat && verificationState !== 'VERIFIED') {
      Toast.show({
        type: 'warningToast',
        text1: 'You cannot reply until you verify your profile',
      });
      return;
    }

    setReply();
  };

  const wrapperStyle = {
    ...styles.wrapper,
    ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
  };

  return (
    <ChatGestureDetector
      isAIBotChatroom={isBotChatroom}
      style={wrapperStyle}
      onLongPress={onLongPress}
      onSwipe={onSwipe}
    >
      <UserSentMessage
        ref={messageBubbleRef}
        chatRoomId={chatRoomId}
        isCommunityChat={isCommunityChat}
        matchProfilePhoto={matchProfilePhoto}
        message={message}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
        onClickAppAction={onClickAppAction}
        onGenerateLinkPreview={onGenerateLinkPreview}
        onPressPOVReply={onPressPOVReply}
        onPressReply={onPressReply}
        onRetry={onRetry}
      />
    </ChatGestureDetector>
  );
};

export default React.memo(Message);
