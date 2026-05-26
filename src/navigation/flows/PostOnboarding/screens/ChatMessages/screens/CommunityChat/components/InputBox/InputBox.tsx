import { dimensions, gridSystem } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useSendCommunityMessageMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import type {
  MatchUserActionMessage,
  MediaMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import { Logger, createTextMessage } from '@utils';
import { Keyboard, View } from 'react-native';
import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { GifSendButton, ImageSendButton } from '../../../../components';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { useNavigation } from '@react-navigation/native';
import { useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReply } from '../../../../providers';
import { createMediaMessage } from '../../../../utils';
import { CommunityChatNavProp } from '../../types';
import styles from './styles';
import type { Props } from './types';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
const MIN_BOTTOM_PADDING = dimensions[5];

const InputBox = ({
  chatRoomId,
  presentEditSheet,
  chatroomIdentifier,
  onSendMessage,
}: Props) => {
  const navigation = useNavigation<CommunityChatNavProp>();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initMutate } = useInitDataMutation();
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
  };
  const textInputRef = useRef<ChatInputboxRef>(null);
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });

  const { data } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      handleName: data.communityHandleName,
      profilePhoto: data.userMedia[0]?.photoUrl,
    }),
    notifyOnChangeProps: ['data'],
  });

  const { mutate } = useSendCommunityMessageMutation({
    onMutate: () => {
      const hasTextedBefore = userAppConfig?.communityMessageSent ?? false;

      if (!hasTextedBefore) {
        Keyboard.dismiss();
        presentEditSheet();
        initMutate({ communityMessageSent: true });
        AnalyticsManager.logEvent({
          eventType: EventEnum.CommunityChat,
          eventName: 'First message sent',
        });
        primitiveStorage.set(
          MetaInfoStorageKeys.LastSentMessageTime,
          Date.now()
        );
      } else {
        const lastSentMessageTime = primitiveStorage.getNumber(
          MetaInfoStorageKeys.LastSentMessageTime
        );
        if (lastSentMessageTime) {
          const lastMessageDate = new Date(lastSentMessageTime);
          const currentDate = new Date();

          const isSameDay =
            lastMessageDate.getFullYear() === currentDate.getFullYear() &&
            lastMessageDate.getMonth() === currentDate.getMonth() &&
            lastMessageDate.getDate() === currentDate.getDate();
          if (!isSameDay) {
            AnalyticsManager.logEvent({
              eventType: EventEnum.CommunityChat,
              eventName: 'Message sent - New day',
            });
          }
        } else {
          AnalyticsManager.logEvent({
            eventType: EventEnum.CommunityChat,
            eventName: 'Message sent - New day',
          });
        }
        primitiveStorage.set(
          MetaInfoStorageKeys.LastSentMessageTime,
          Date.now()
        );
      }

      clearReply();
    },
  });
  const sendMessage = (messageText: string) => {
    const message = hasReply
      ? createTextMessage({
          content: messageText,
          senderId: data?.userId ?? 0,
          type: 'textReply',
          reply: replyDetails.message as
            | TextMessage
            | MediaMessage
            | MatchUserActionMessage,
          senderMeta: {
            handle: data?.handleName ?? '',
            profilePhoto: data?.profilePhoto ?? '',
          },
        })
      : createTextMessage({
          content: messageText,
          senderId: data?.userId ?? 0,
          type: 'text',
          senderMeta: {
            handle: data?.handleName ?? '',
            profilePhoto: data?.profilePhoto ?? '',
          },
        });
    onSendMessage();
    mutate({ chatRoomId: chatRoomId ?? '', message, chatroomIdentifier });
  };

  const sendImage = (localImagePath: string, caption?: string) => {
    if (!chatRoomId) {
      const error = new Error(
        'Cannot send message since CS chat room ID is not available.'
      );
      Logger.error({ error });
      throw error;
    }

    if (!data?.userId) {
      const error = new Error(
        'Cannot send message since self user ID is not available.'
      );
      Logger.error({ error });
      throw error;
    }

    const message = replyDetails.message
      ? createMediaMessage({
          content: [{ url: localImagePath, type: 'image', caption }],
          senderId: data.userId,
          type: 'mediaReply',
          reply: replyDetails.message as
            | TextMessage
            | MediaMessage
            | MatchUserActionMessage,
          width: CHAT_BUBBLE_WIDTH,
          senderMeta: {
            handle: data?.handleName ?? '',
            profilePhoto: data?.profilePhoto ?? '',
          },
        })
      : createMediaMessage({
          content: [{ url: localImagePath, type: 'image', caption }],
          senderId: data.userId,
          type: 'media',
          width: CHAT_BUBBLE_WIDTH,
          senderMeta: {
            handle: data?.handleName ?? '',
            profilePhoto: data?.profilePhoto ?? '',
          },
        });

    mutate({ chatRoomId, message, chatroomIdentifier });
    onSendMessage();
  };

  const onPressImageSend = (imagepath: string) => {
    navigation.navigate('MediaCaption', {
      localImage: imagepath,
      onSubmitCaption: (imgPt, caption) => {
        const finalPath =
          (Array.isArray(imgPt) ? imgPt[0] : imgPt) || imagepath;
        const finalCaption = Array.isArray(caption) ? caption[0] : caption;
        sendImage(finalPath, finalCaption);
      },
    });
  };

  const renderedReplyTag = hasReply ? (
    <View style={styles.replyAndDividerWrapper}>
      <ChatInputBoxReplyTag
        reply={replyDetails?.message as UserSentMessage}
        senderName={
          replyDetails.message.senderId === data?.userId
            ? 'You'
            : replyDetails.message.senderMeta?.handle ?? ''
        }
        onClear={clearReply}
      />
      <View style={styles.divider} />
    </View>
  ) : null;

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <ChatInputBox
        ref={textInputRef}
        otherRenderedMessageOptions={
          <View style={styles.imageIconWrapper}>
            <ImageSendButton
              multiplePhotosEnabled={false}
              viewOnceEnabled={false}
              onSend={(localImagePath) => {
                const path = Array.isArray(localImagePath)
                  ? localImagePath[0]
                  : localImagePath;
                if (path) onPressImageSend(path);
              }}
            />
            <GifSendButton
              chatRoomId={chatRoomId ?? ''}
              reply={replyDetails.message}
              selfUserId={data?.userId ?? 0}
              onSend={(messageData) => {
                mutate({
                  message: {
                    ...messageData.message,
                    senderMeta: {
                      handle: data?.handleName ?? '',
                      profilePhoto: data?.profilePhoto ?? '',
                    },
                  },
                  chatRoomId: messageData.chatRoomId,
                  chatroomIdentifier,
                });
                onSendMessage();
              }}
            />
          </View>
        }
        onSend={sendMessage}
      >
        {renderedReplyTag}
      </ChatInputBox>
    </View>
  );
};

export default InputBox;
