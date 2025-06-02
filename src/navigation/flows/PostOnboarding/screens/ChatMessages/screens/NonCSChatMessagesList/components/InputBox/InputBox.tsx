import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { GifSendButton, ImageSendButton } from '../../../../components';
import { Keyboard, Platform, Pressable, View } from 'react-native';
import type {
  MediaMessage,
  POVReplyMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import {
  QueryKeyGenerator,
  convertCamelToSnake,
  createTextMessage,
} from '@utils';
import { colors, gridSystem } from '@foundation';
import {
  useChatAssistantDetailsQuery,
  usePopulateChatInputQuery,
  useSendAIBotMessageMutation,
  useSendMessageMutation,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import type { Props } from './types';
import { Show } from '@components';
import { createMediaMessage } from '../../../../utils';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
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
  const navigation = useNavigation<NavigationProp>();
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
  const onPressImageSend = (imagepath: string) => {
    navigation.navigate('MediaCaption', {
      localImage: imagepath,
      onSubmitCaption: (caption) => {
        sendImage(imagepath, caption);
      },
    });
  };
  const sendImage = (localImagePath: string, caption?: string) => {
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
          content: [{ url: localImagePath, type: 'image', caption: caption }],
          senderId: selfUserId,
          type: 'mediaReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
          width: CHAT_BUBBLE_WIDTH,
        })
      : createMediaMessage({
          content: [{ url: localImagePath, type: 'image', caption: caption }],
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
        otherRenderedMessageOptions={
          <View style={styles.imageIconWrapper}>
            <ImageSendButton onSend={onPressImageSend} />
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

export default InputBox;
