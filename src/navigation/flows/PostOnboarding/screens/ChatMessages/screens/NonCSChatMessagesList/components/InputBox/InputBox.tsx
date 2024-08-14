import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import type { GifSendButtonProps, Props } from './types';
import {
  GiphyDialog,
  GiphyDialogEvent,
  GiphyDialogMediaSelectEventHandler,
} from '@giphy/react-native-sdk';
import { IconButton, Show, ThunderBoltIcon } from '@components';
import { Keyboard, Pressable, View } from 'react-native';
import type { MediaMessage, TextMessage, UserSentMessage } from '@types';
import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { useSendAIBotMessageMutation, useSendMessageMutation } from '@hooks';

import FastImage from 'react-native-fast-image';
import { ImageSendButton } from '../../../../components';
import { createMediaMessage } from '../../../../utils';
import { createTextMessage } from '@utils';
import styles from './styles';
import { useEffect } from 'react';
import { useReply } from '../../../../providers';

// import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
// const MIN_BOTTOM_PADDING = dimensions[5];

const InputBox = ({
  chatRoomId,
  selfUserId,
  scrollToBottom,
  isBotChatroom,
  conversationId,
  onSendMessage,
  botType,
  onPressChatAssistant,
}: Props) => {
  // const { bottom } = useSafeAreaInsets();
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });
  const wrapperStyle = {
    paddingBottom: 0,
  };

  const { mutate } = useSendMessageMutation({
    onMutate: clearReply,
  });
  const { mutate: aiBotMutate } = useSendAIBotMessageMutation({
    onMutate: clearReply,
  });
  const sendMessage = (messageText: string) => {
    const message = hasReply
      ? createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'textReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
        })
      : createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'text',
        });
    if (isBotChatroom) {
      if (onSendMessage) onSendMessage();
      aiBotMutate({ chatRoomId, message, conversationId, botType });
    } else mutate({ chatRoomId, message });
    if (scrollToBottom) {
      scrollToBottom();
    }
  };

  const sendImage = (localImagePath: string) => {
    const message = replyDetails.message
      ? createMediaMessage({
          content: [{ url: localImagePath, type: 'image' }],
          senderId: selfUserId,
          type: 'mediaReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
          width: CHAT_BUBBLE_WIDTH,
        })
      : createMediaMessage({
          content: [{ url: localImagePath, type: 'image' }],
          senderId: selfUserId,
          type: 'media',
          width: CHAT_BUBBLE_WIDTH,
        });
    if (isBotChatroom) {
      if (onSendMessage) onSendMessage();
      aiBotMutate({ chatRoomId, message, conversationId });
    } else mutate({ chatRoomId, message });
  };

  const renderedReplyTag = hasReply ? (
    <View style={styles.replyAndDividerWrapper}>
      <ChatInputBoxReplyTag
        reply={replyDetails?.message as UserSentMessage}
        senderName={replyDetails?.senderName as string}
        onClear={clearReply}
      />
      <View style={styles.divider} />
    </View>
  ) : null;

  return (
    <View
      style={[
        styles.wrapper,
        wrapperStyle,
        isBotChatroom ? { backgroundColor: colors.common.white } : {},
      ]}
    >
      <Pressable
        style={{
          height: 48,
          width: 48,
          borderRadius: borderRadii.full,
          backgroundColor: colors.background.white,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1.4,
          borderColor: colors.divider.dividerBlueDiv,
        }}
        onPress={onPressChatAssistant}
      >
        <FastImage
          source={require('@images/ai-bot-screen/ai-bot.webp')}
          style={{
            height: 24,
            width: 24,
          }}
        />
      </Pressable>
      <ChatInputBox
        leftSlot={
          <IconButton
            colorScheme="green"
            icon={<ThunderBoltIcon size={dimensions[4]} />}
            size="md"
          />
        }
        otherRenderedMessageOptions={
          <View style={styles.imageIconWrapper}>
            <ImageSendButton onSend={sendImage} />
            <Show when={!isBotChatroom}>
              <GifSendButton
                chatRoomId={chatRoomId}
                reply={replyDetails.message}
                selfUserId={selfUserId}
                onSend={mutate}
              />
            </Show>
          </View>
        }
        onSend={sendMessage}
      >
        {renderedReplyTag}
      </ChatInputBox>
    </View>
  );
};

const GifSendButton = ({
  chatRoomId,
  reply,
  selfUserId,
  onSend,
}: GifSendButtonProps) => {
  // Handling GIFs selection in GiphyDialog
  useEffect(() => {
    const gifSelectHandler: GiphyDialogMediaSelectEventHandler = ({
      media,
    }) => {
      GiphyDialog.hide();

      const components = media.data.url.split('-');
      const mediaId = components[components.length - 1];
      const message = reply
        ? createMediaMessage({
            content: [{ url: media.data.url, type: 'gif', mediaId: mediaId }],
            senderId: selfUserId,
            type: 'mediaReply',
            reply: reply as TextMessage | MediaMessage,
            width: CHAT_BUBBLE_WIDTH,
          })
        : createMediaMessage({
            content: [{ url: media.data.url, type: 'gif', mediaId: mediaId }],
            senderId: selfUserId,
            type: 'media',
            width: CHAT_BUBBLE_WIDTH,
          });

      onSend({ message, chatRoomId });
    };

    const listener = GiphyDialog.addListener(
      GiphyDialogEvent.MediaSelected,
      gifSelectHandler
    );

    return listener.remove;
  }, [chatRoomId, reply, selfUserId, onSend]);

  return (
    <Pressable
      onPress={() => {
        Keyboard.dismiss();
        setTimeout(() => {
          GiphyDialog.show();
        }, 300);
      }}
    >
      <FastImage
        source={require('@images/chat-screen/gif-icon.webp')}
        style={styles.imageIcon}
      />
    </Pressable>
  );
};

export default InputBox;
