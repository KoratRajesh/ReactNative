import { AnalyticsManager, EventEnum } from '@managers';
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
  useAIPickupLineLocalData,
  useChatAssistantDetailsQuery,
  usePopulateChatInputQuery,
  useSendAIBotMessageMutation,
  useSendMessageMutation,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from 'react-native-fast-image';
import { NavigationProp } from '../../types';
import type { Props } from './types';
import { Show } from '@components';
import { createMediaMessage } from '../../../../utils';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useFeatureValue } from '@growthbook/growthbook-react';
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
  otherUserId,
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

  const ref = useRef('');

  const { data: featureDetails } = useChatAssistantDetailsQuery();
  const { data: pickupLineData } = useAIPickupLineLocalData();
  useEffect(() => {
    if (data) {
      textInputRef.current?.setText(data?.text);
      ref.current = data?.text;
      client.setQueryData(QueryKeyGenerator.PopulateChatInput(), () => {
        return null;
      });
      textInputRef.current?.focus();
    }
  }, [client, data]);

  const { mutate } = useSendMessageMutation({
    onMutate: () => {
      clearReply();
      ref.current = '';
    },
  });

  const { mutate: aiBotMutate } = useSendAIBotMessageMutation({
    onMutate: clearReply,
  });

  const getChatroomUserMessageCount = async () => {
    const userCount = await firestore()
      .collection('chatrooms_v2')
      .doc(chatRoomId)
      .collection('chats')
      .where('sender', '==', selfUserId)
      .count()
      .get();

    const otherUserCount = await firestore()
      .collection('chatrooms_v2')
      .doc(chatRoomId)
      .collection('chats')
      .where('sender', '==', otherUserId)
      .count()
      .get();

    return {
      otherUserMessages: otherUserCount.data().count,
      userMessages: userCount.data().count,
    };
  };

  const isSimilarText = (userInput: string, botInput: string) => {
    const words1 = userInput.toLowerCase().split(/\s+/);
    const words2 = botInput.toLowerCase().split(/\s+/);

    const set1 = new Set(words1);
    const set2 = new Set(words2);

    const commonWords = [...set1].filter((word) => set2.has(word));
    const totalWords = Math.max(words1.length, words2.length);

    const similarity = (commonWords.length / totalWords) * 100;

    return similarity > 70;
  };

  const variant = useFeatureValue('genie-new-prompt', 'old-prompt');

  const sendMessage = async (messageText: string) => {
    const isSimilar = isSimilarText(messageText, ref.current);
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

    if (isSimilar) {
      const { otherUserMessages, userMessages } =
        await getChatroomUserMessageCount();
      AnalyticsManager.logEvent({
        eventType: EventEnum.DatingCoachPopUp,
        eventName: 'Pickup line used',
        properties: {
          original_pickup_line: ref.current,
          text: messageText,
          variant,
          user_message_count: userMessages,
          other_user_message_count: otherUserMessages,
          chatroom_status:
            userMessages > 0 && otherUserMessages > 0 ? 'both-way' : 'one-way',
          ...pickupLineData,
        },
      });
      client.setQueryData(QueryKeyGenerator.AIPickupLineLocalData(), () => {
        return null;
      });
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
                otherUserId={otherUserId}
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
