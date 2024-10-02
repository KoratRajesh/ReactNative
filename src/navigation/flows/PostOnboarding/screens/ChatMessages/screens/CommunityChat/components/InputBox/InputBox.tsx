import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { GifSendButton, ImageSendButton } from '../../../../components';
import { Logger, createTextMessage } from '@utils';
import type {
  MatchUserActionMessage,
  MediaMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import { dimensions, gridSystem } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useSendCommunityMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import type { Props } from './types';
import { View } from 'react-native';
import { createMediaMessage } from '../../../../utils';
import styles from './styles';
import { useRef } from 'react';
import { useReply } from '../../../../providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CommunityChatNavProp } from '../../types';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
const MIN_BOTTOM_PADDING = dimensions[5];

const InputBox = ({ chatRoomId, presentEditSheet }: Props) => {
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
      profilePhoto: data.userMedia[0].photoUrl,
    }),
    notifyOnChangeProps: ['data'],
  });

  const { mutate } = useSendCommunityMessageMutation({
    onMutate: () => {
      const hasTextedBefore =
        userAppConfig?.communityMessageSentMap[chatRoomId ?? ''] ?? false;
      if (!hasTextedBefore) {
        presentEditSheet();
        initMutate({ communityMessageSentMap: { [chatRoomId ?? '']: true } });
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

    mutate({ chatRoomId: chatRoomId ?? '', message });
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

    mutate({ chatRoomId, message });
  };

  const onPressImageSend = (imagepath: string) => {
    navigation.navigate('MediaCaption', {
      localImage: imagepath,
      onSubmitCaption: (caption) => {
        sendImage(imagepath, caption);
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
            <ImageSendButton onSend={onPressImageSend} />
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
                });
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
