import {
  GiphyDialog,
  GiphyDialogEvent,
  GiphyDialogMediaSelectEventHandler,
} from '@giphy/react-native-sdk';
import { MediaMessage, TextMessage } from '@types';
import { useEffect } from 'react';
import { Keyboard, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { GifSendButtonProps } from '../../screens/NonCSChatMessagesList/components/InputBox/types';
import { gridSystem } from '@foundation';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import { createMediaMessage } from '../../utils';
import styles from './styles';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
// const MIN_BOTTOM_PADDING = dimensions[5];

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

      if (
        reply &&
        reply.type === 'povReply' &&
        reply.sendStatus === 'sending'
      ) {
        const message = createPovReplyMessage({
          meta: { ...reply.meta },
          content: [{ url: media.data.url, type: 'gif', mediaId: mediaId }],
          senderId: selfUserId,
        });

        onSend({ message, chatRoomId });
        return;
      }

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

export default GifSendButton;
