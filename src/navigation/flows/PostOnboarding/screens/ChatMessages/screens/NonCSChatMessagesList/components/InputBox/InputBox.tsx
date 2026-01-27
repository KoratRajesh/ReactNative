import { AnalyticsManager, EventEnum } from '@managers';
import {
  BotIcon,
  PrimaryButton,
  Show,
  StyledText,
  TopNavIconButton,
  Triangle,
} from '@components';
import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { GifSendButton, ImageSendButton } from '../../../../components';
import { Keyboard, Modal, Platform, Pressable, View } from 'react-native';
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
import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useChatAssistantDetailsQuery,
  useChatMessagesQuery,
  usePopulateChatInputQuery,
  useSendAIBotMessageMutation,
  useSendMessageMutation,
} from '@hooks';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import ChatProfileSctionReplyCard from '../ChatProfileSctionReplyCard';
import { NavigationProp } from '../../types';
import type { Props } from './types';
import { USER_CAME_COUNT } from '../Genie/constants';
import { createMediaMessage } from '../../../../utils';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import { createProfileSectionReplyMessage } from '@utils/createProfileSectionReplyMessage';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { useReply } from '../../../../providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from '@d11/react-native-fast-image';

// import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
// const MIN_BOTTOM_PADDING = dimensions[5];

const InputBox = ({
  chatRoomId,
  selfUserId,
  scrollToBottom,
  isBotChatroom,
  conversationId,
  onChangeText,
  onSendMessage,
  botType,
  onPressChatAssistant,
  onShowKeyboard,
  onHideKeyboard,
  prefilledInput,
  profileSectionReply,
  onClearProfileSctionReply,
  hideAIAssistant = false,
  onMessageSend,
  coachButtonVariant = 'A',
}: Props) => {
  const { data: chatMessages } = useChatMessagesQuery({
    chatRoomId,
    enabled: false,
  });
  const { bottom } = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const [isAIAssistantVisible, setIsAIAssistantVisible] = useState(
    !hideAIAssistant
  );

  console.log('onChangeText 2', onChangeText);
  const [showNudge, setShowNudge] = useState(false);
  const client = useQueryClient();
  const clearReply = () => {
    dispatchReply({ type: 'clear' });
    setProfileSectionReplyInfo(undefined);
    if (onMessageSend) onMessageSend();
  };
  const wrapperStyle = {
    paddingBottom: 0,
  };
  const textInputRef = useRef<ChatInputboxRef>(null);
  const { data } = usePopulateChatInputQuery();

  const [profileSectionReplyInfo, setProfileSectionReplyInfo] =
    useState(profileSectionReply);
  useEffect(() => {
    textInputRef.current?.focus();
    setProfileSectionReplyInfo(profileSectionReply);
  }, [profileSectionReply]);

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
  useEffect(() => {
    const checkNudge = async () => {
      const messages = chatMessages?.pages?.flat() || [];
      if (messages.length > 1) {
        const [showNudge, userCameCount] = await Promise.all([
          AsyncStorage.getItem('showNudge'),
          AsyncStorage.getItem(USER_CAME_COUNT),
        ]);
        if (!showNudge && userCameCount && parseInt(userCameCount) == 2) {
          setShowNudge(true);
        }
      }
    };
    const timeOut = setTimeout(() => {
      checkNudge();
    }, 2000);
    return () => {
      clearTimeout(timeOut);
    };
  }, [chatMessages?.pages, selfUserId]);
  useEffect(() => {
    if (prefilledInput) {
      textInputRef.current?.setText(prefilledInput);
      setTimeout(() => {
        try {
          textInputRef.current?.focus();
        } catch (err) {
          textInputRef.current?.focus();
        }
      }, 1000);
    }
  }, [prefilledInput]);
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
    if (profileSectionReply?.meta) {
      const message = createProfileSectionReplyMessage({
        meta: profileSectionReply.meta,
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
    console.log('message.messageId', message.messageId, onSendMessage);
    if (onSendMessage) onSendMessage(message.messageId, messageText);
    if (isBotChatroom) {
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
      onSubmitCaption: (_imagePath, caption) => {
        sendImage(_imagePath, caption);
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
    if (onSendMessage) onSendMessage(message.messageId);

    if (isBotChatroom) {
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
      if (!hideAIAssistant) setIsAIAssistantVisible(true);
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
  }, [hideAIAssistant, onHideKeyboard, onShowKeyboard]);
  const removeNudge = useCallback(async () => {
    await AsyncStorage.setItem('showNudge', 'true');
    setShowNudge(false);
  }, []);
  const removeNudgeAndOpenAiChat = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DATING_COACH_TOOLTIP,
      eventName: 'Clicked',
      properties: {
        source: 'chatroom',
      },
    });
    removeNudge();
    onPressChatAssistant?.();
  }, [onPressChatAssistant, removeNudge]);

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

  const renderedProfileSectionReply =
    !hasReply && profileSectionReplyInfo ? (
      <View style={styles.replyAndDividerWrapper}>
        <ChatProfileSctionReplyCard
          graphic={profileSectionReplyInfo.meta.meta?.userMemeInsights?.graphic}
          mediaUrl={profileSectionReplyInfo.meta.complimentedOnAsset.url ?? ''}
          pattern={profileSectionReplyInfo.meta.meta?.userMemeInsights?.pattern}
          section={profileSectionReplyInfo.meta.section}
          gradient={
            profileSectionReplyInfo.meta.meta?.userMemeInsights?.gradient
          }
          onClear={onClearProfileSctionReply}
        />
        <View style={styles.divider} />
      </View>
    ) : null;

  useEffect(() => {
    if (showNudge) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_TOOLTIP,
        eventName: 'Appeared',
        properties: {
          source: 'chatroom',
        },
      });
    }
  }, [showNudge]);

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
      <ChatInputBox
        ref={textInputRef}
        boxContentStyle={{ paddingVertical: 6 }}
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
        onChangeText={onChangeText}
        onSend={sendMessage}
      >
        {renderedReplyTag}
        {renderedProfileSectionReply}
      </ChatInputBox>
      <Show
        when={
          isAIAssistantVisible && featureDetails
            ? featureDetails?.isFeatureEnabled
            : false
        }
      >
        {showNudge ? (
          <View style={{ height: 24, width: 30 }} />
        ) : coachButtonVariant === 'B' ? (
          <TopNavIconButton
            withBackground
            colorScheme="blue"
            size="xl"
            icon={
              <FastImage
                resizeMode="contain"
                source={require('@images/chat-screen/dating-coach.webp')}
                style={{ height: 34, aspectRatio: 1 }}
              />
            }
            onPress={onPressChatAssistant}
          />
        ) : (
          <PrimaryButton
            borderRadius={30}
            borderWidth={0}
            label=""
            size="md"
            style={{ paddingHorizontal: 5 }}
            wrapperStyle={{ height: 44 }}
            customChild={
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <FastImage
                  resizeMode="contain"
                  source={require('@images/chat-screen/dating-coach.webp')}
                  style={{ height: 34, aspectRatio: 1 }}
                />
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="c1-m"
                >
                  {`Dating \ncoach`}
                </StyledText>
              </View>
            }
            onPress={onPressChatAssistant}
          />
        )}
      </Show>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showNudge}
        onRequestClose={removeNudge}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: colors.common.lowOpacityBlack }}
          onPress={removeNudge}
        >
          <View
            style={{
              justifyContent: 'flex-end',
              paddingHorizontal: dimensions[3],
              paddingBottom: Math.max(28, bottom),
              flex: 1,
            }}
          >
            <View
              style={{
                backgroundColor: colors.greenShades.gShadesGreen_10,
                borderRadius: borderRadii.sm,
                paddingVertical: dimensions[3],
                paddingHorizontal: dimensions[4],
              }}
            >
              <StyledText variant="b2-m">
                Not sure how to initiate a conversation? Take{' '}
                <StyledText
                  style={{ color: colors.primary.yaleBlue }}
                  variant="b2-m"
                  onPress={removeNudgeAndOpenAiChat}
                >
                  AI help{' '}
                </StyledText>
                for this chatroom!
              </StyledText>
            </View>
            <View
              style={{
                transform: [{ rotate: '180deg' }],
                marginRight: dimensions[2],
                marginTop: dimensions[1] * -1,
              }}
            >
              <Triangle color={colors.greenShades.gShadesGreen_10} size={10} />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View
                style={{
                  borderWidth: 2,
                  borderColor: colors.common.white,
                  borderRadius: borderRadii.full,
                }}
              >
                <TopNavIconButton
                  withBackground
                  colorScheme="blue"
                  icon={<BotIcon size={24} />}
                  size="lg"
                  onPress={removeNudgeAndOpenAiChat}
                />
              </View>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default InputBox;
