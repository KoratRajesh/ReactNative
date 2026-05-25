import type { AiInputRef, GifSendButtonProps, Props } from './types';
import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '@navigation/flows/PostOnboarding/components';
import {
  GiphyDialog,
  GiphyDialogEvent,
  GiphyDialogMediaSelectEventHandler,
} from '@giphy/react-native-sdk';
import { Keyboard, Platform, Pressable, View } from 'react-native';
import type { MediaMessage, TextMessage, UserSentMessage } from '@types';
import { convertCamelToSnake, createTextMessage } from '@utils';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useSendAIBotMessageMutation, useSendMessageMutation } from '@hooks';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from '@d11/react-native-fast-image';
import { ImageSendButton } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { Show } from '@components';
import { createMediaMessage } from '@navigation/flows/PostOnboarding/screens/ChatMessages/utils';
import { gridSystem } from '@foundation';
import styles from './styles';
import { useReply } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const InputBox = forwardRef<AiInputRef, Props>(
  (
    {
      chatRoomId,
      selfUserId,
      scrollToBottom,
      isBotChatroom,
      conversationId,
      onSendMessage,
      onPressGift,
      botType,
      isGiftEnabled,
    },
    ref
  ) => {
    const [replyDetails, dispatchReply] = useReply();
    const textInputRef = useRef<ChatInputboxRef>(null);
    const hasReply = Object.keys(replyDetails).length > 0;
    const clearReply = () => dispatchReply({ type: 'clear' });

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
        aiBotMutate({
          chatRoomId,
          message,
          conversationId,
          botType: convertCamelToSnake(botType ?? ''),
        });
      } else mutate({ chatRoomId, message });
      if (scrollToBottom) {
        scrollToBottom();
      }
    };

    const [isGiftVisible, setIsGiftVisible] = useState(true);
    useEffect(() => {
      const showKeyboard = () => {
        setIsGiftVisible(false);
      };
      const hideKeyboard = () => {
        setIsGiftVisible(true);
      };

      let showListener, hideListener;

      if (Platform.OS === 'ios') {
        showListener = Keyboard.addListener('keyboardWillShow', showKeyboard);
        hideListener = Keyboard.addListener('keyboardWillHide', hideKeyboard);
      } else if (Platform.OS === 'android') {
        showListener = Keyboard.addListener('keyboardDidShow', showKeyboard);
        hideListener = Keyboard.addListener('keyboardDidHide', hideKeyboard);
      }

      return () => {
        if (showListener) showListener.remove();
        if (hideListener) hideListener.remove();
      };
    }, []);
    const sendImage = (localImagePath: string) => {
      const message = replyDetails.message
        ? createMediaMessage({
            content: [{ url: localImagePath, type: 'image', caption: '' }],
            senderId: selfUserId,
            type: 'mediaReply',
            reply: replyDetails.message as TextMessage | MediaMessage,
            width: CHAT_BUBBLE_WIDTH,
          })
        : createMediaMessage({
            content: [{ url: localImagePath, type: 'image', caption: '' }],
            senderId: selfUserId,
            type: 'media',
            width: CHAT_BUBBLE_WIDTH,
          });
      if (isBotChatroom) {
        if (onSendMessage) onSendMessage();
        aiBotMutate({
          chatRoomId,
          message,
          conversationId,
          botType: convertCamelToSnake(botType ?? ''),
        });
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

    useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          textInputRef.current?.focus();
        },
      }),
      []
    );

    return (
      <View style={[styles.wrapper, styles.row]}>
        <Show when={isGiftEnabled ?? false ? isGiftVisible : null}>
          <Pressable style={styles.giftWrapper} onPress={onPressGift}>
            <FastImage
              source={require('@images/ai-bot-screen/gift-icon.webp')}
              style={styles.giftIcon}
            />
          </Pressable>
        </Show>
        <View style={styles.inputWrapper}>
          <ChatInputBox
            ref={textInputRef}
            otherRenderedMessageOptions={
              <View style={styles.imageIconWrapper}>
                <ImageSendButton
                  multiplePhotosEnabled={false}
                  viewOnceEnabled={false}
                  onSend={(imagePath) => {
                    const path = Array.isArray(imagePath)
                      ? imagePath[0]
                      : imagePath;
                    if (path) sendImage(path);
                  }}
                />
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
      </View>
    );
  }
);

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
