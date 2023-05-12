import { useEffect } from 'react';
import { Image, Pressable, View } from 'react-native';
import {
  GiphyDialog,
  GiphyDialogEvent,
  GiphyDialogMediaSelectEventHandler,
} from '@giphy/react-native-sdk';

import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';

import { useSendMessageMutation } from '@hooks';
import { useReply } from '../../../../providers';

import { createMediaMessage } from '../../utils';
import { createTextMessage, getImageFromGallery, Logger } from '@utils';

import styles from './styles';
import { gridSystem } from '@foundation';

import type { GifSendButtonProps, ImageSendButtonProps, Props } from './types';
import type { MediaMessage, TextMessage, UserSentMessage } from '@types';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const InputBox = ({ chatRoomId, selfUserId }: Props) => {
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });

  const { mutate } = useSendMessageMutation({ onMutate: clearReply });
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

    mutate({ chatRoomId, message });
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

    mutate({ chatRoomId, message });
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
    <View style={styles.wrapper}>
      <ChatInputBox
        otherRenderedMessageOptions={
          <View style={styles.imageIconWrapper}>
            <ImageSendButton onSend={sendImage} />
            <GifSendButton
              chatRoomId={chatRoomId}
              reply={replyDetails.message}
              selfUserId={selfUserId}
              onSend={mutate}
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

const ImageSendButton = ({ onSend }: ImageSendButtonProps) => {
  const sendImageFromGallery = async () => {
    try {
      const image = await getImageFromGallery({
        pickerOptions: { includeBase64: true },
        cropperOptions: { includeBase64: true },
      });

      const localPath = image.path;
      onSend(localPath);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to pick image from gallery', { cause: error }),
      });
    }
  };

  return (
    <Pressable onPress={sendImageFromGallery}>
      <Image
        source={require('@images/common/image-icon.webp')}
        style={styles.imageIcon}
      />
    </Pressable>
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
    <Pressable onPress={GiphyDialog.show}>
      <Image
        source={require('@images/chat-screen/gif-icon.webp')}
        style={styles.imageIcon}
      />
    </Pressable>
  );
};

export default InputBox;
