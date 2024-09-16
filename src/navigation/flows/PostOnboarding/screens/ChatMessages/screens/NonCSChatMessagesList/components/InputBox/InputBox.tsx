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
import { Keyboard, Platform, Pressable, View } from 'react-native';
import type {
  MediaMessage,
  POVReplyMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import { QueryKeyGenerator, createTextMessage } from '@utils';
import { colors, dimensions, gridSystem } from '@foundation';
import {
  useChatAssistantDetailsQuery,
  usePopulateChatInputQuery,
  useSendAIBotMessageMutation,
  useSendMessageMutation,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from 'react-native-fast-image';
import { ImageSendButton } from '../../../../components';
import { createMediaMessage } from '../../../../utils';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import styles from './styles';
import { useQueryClient } from '@providers';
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
  onShowKeyboard,
  onHideKeyboard,
}: Props) => {
  // const { bottom } = useSafeAreaInsets();
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const [isAIAssistantVisible, setIsAIAssistantVisible] = useState(true);
  const client = useQueryClient();
  const clearReply = () => dispatchReply({ type: 'clear' });
  const wrapperStyle = {
    paddingBottom: 0,
  };
  const textInputRef = useRef<ChatInputboxRef>(null);
  const { data } = usePopulateChatInputQuery();

  const { data: featureDetails } = useChatAssistantDetailsQuery();

  useEffect(() => {
    if (data) {
      textInputRef.current?.setText(data?.text);
      client.setQueryData(QueryKeyGenerator.PopulateChatInput(), () => {
        return null;
      });
      textInputRef.current?.focus();
    }
  }, [client, data]);

  const { mutate } = useSendMessageMutation({
    onMutate: clearReply,
  });
  const { mutate: aiBotMutate } = useSendAIBotMessageMutation({
    onMutate: clearReply,
  });
  const sendMessage = (messageText: string) => {
    console.log(replyDetails.message.sendStatus, 'send status');
    if (
      hasReply &&
      replyDetails.message.type === 'povReply' &&
      replyDetails.message.sendStatus === 'sending'
    ) {
      const message = createPovReplyMessage({
        meta: { ...replyDetails.message.meta },
        content: messageText,
        senderId: selfUserId,
      });

      mutate({ chatRoomId, message });
      if (scrollToBottom) {
        scrollToBottom();
      }

      return;
    }
    const message = hasReply
      ? createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'textReply',
          reply: replyDetails.message as
            | TextMessage
            | MediaMessage
            | POVReplyMessage,
        })
      : createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'text',
        });
    console.log(message, 'message');
    if (isBotChatroom) {
      if (onSendMessage) onSendMessage();
      aiBotMutate({ chatRoomId, message, conversationId, botType });
    } else mutate({ chatRoomId, message });
    if (scrollToBottom) {
      scrollToBottom();
    }
  };

  const sendImage = (localImagePath: string) => {
    if (
      hasReply &&
      replyDetails.message.type === 'povReply' &&
      replyDetails.message.sendStatus === 'sending'
    ) {
      const message = createPovReplyMessage({
        meta: { ...replyDetails.message.meta },
        content: [{ url: localImagePath, type: 'image' }],
        senderId: selfUserId,
      });

      mutate({ chatRoomId, message });
      if (scrollToBottom) {
        scrollToBottom();
      }

      return;
    }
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

  useEffect(() => {
    const showKeyboard = () => {
      setIsAIAssistantVisible(false);
      if (onShowKeyboard) onShowKeyboard();
    };
    const hideKeyboard = () => {
      setIsAIAssistantVisible(true);
      if (onHideKeyboard) onHideKeyboard();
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
  }, [onHideKeyboard, onShowKeyboard]);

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
        isBotChatroom
          ? { backgroundColor: colors.common.white }
          : { backgroundColor: colors.background.arcticBlue },
      ]}
    >
      <Show
        when={
          isAIAssistantVisible && featureDetails
            ? featureDetails?.isFeatureEnabled
            : false
        }
      >
        <Pressable
          style={{
            height: 44,
            width: 44,
          }}
          onPress={onPressChatAssistant}
        >
          <FastImage
            source={require('@images/ai-chat-assistant/genie-chat-icon.webp')}
            style={{
              height: 44,
              width: 44,
            }}
          />
        </Pressable>
      </Show>
      <ChatInputBox
        ref={textInputRef}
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

export default InputBox;
