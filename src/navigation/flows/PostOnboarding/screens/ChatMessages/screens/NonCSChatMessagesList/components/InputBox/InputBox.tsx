import { AnalyticsManager, EventEnum } from '@managers';
import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { GifSendButton, ImageSendButton } from '../../../../components';
import { Keyboard, Platform, View } from 'react-native';
import type {
  MediaMessage,
  POVReplyMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import { PrimaryButton, Show, StyledText, TopNavIconButton } from '@components';
import {
  QueryKeyGenerator,
  convertCamelToSnake,
  createTextMessage,
} from '@utils';
import { colors, gridSystem } from '@foundation';
import {
  useChatAssistantDetailsQuery,
  useChatMessagesQuery,
  usePopulateChatInputQuery,
  useSendAIBotMessageMutation,
  useSendMessageMutation,
} from '@hooks';
import { memo, useEffect, useRef, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import ChatProfileSctionReplyCard from '../ChatProfileSctionReplyCard';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import type { Props } from './types';
import { USER_CAME_COUNT } from '../Genie/constants';
import { createMediaMessage } from '../../../../utils';
import { createPovReplyMessage } from '@utils/createPovReplyMessage';
import { createProfileSectionReplyMessage } from '@utils/createProfileSectionReplyMessage';
import styles from './styles';
import { useGenieEventParams } from '@hooks/genie';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { useReply } from '../../../../providers';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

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
  viewOnceEnabled,
  multiplePhotosEnabled,
}: Props) => {
  const { getCommonProperties } = useGenieEventParams({
    chatRoomId,
    selfId: selfUserId,
  });
  const { data: chatMessages } = useChatMessagesQuery({
    chatRoomId,
    enabled: false,
  });
  const navigation = useNavigation<NavigationProp>();
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const [isAIAssistantVisible, setIsAIAssistantVisible] = useState(
    !hideAIAssistant
  );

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
  const onPressImageSend = (
    imagepath: string | string[],
    caption?: string | string[],
    isViewOnce?: boolean
  ) => {
    const photoCount = Array.isArray(imagepath) ? imagepath.length : 1;
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Send Photo',
      properties: {
        type: isViewOnce ? 'view_once' : 'save_in_chat',
        no_of_photos: photoCount,
      },
    });

    if (caption !== undefined) {
      if (Array.isArray(imagepath)) {
        if (Array.isArray(caption)) {
          interface ImageBatch {
            paths: string[];
            caption?: string;
          }
          const batches: ImageBatch[] = [];
          let currentNoCaptionBatch: string[] = [];
          for (let i = 0; i < imagepath.length; i++) {
            const path = imagepath[i];
            const cap = caption[i];
            if (cap && cap.trim().length > 0) {
              if (currentNoCaptionBatch.length > 0) {
                batches.push({ paths: [...currentNoCaptionBatch] });
                currentNoCaptionBatch = [];
              }
              batches.push({ paths: [path], caption: cap.trim() });
            } else {
              currentNoCaptionBatch.push(path);
            }
          }
          if (currentNoCaptionBatch.length > 0) {
            batches.push({ paths: [...currentNoCaptionBatch] });
          }

          batches.forEach((batch, idx) => {
            setTimeout(() => {
              sendImage(batch.paths, batch.caption, isViewOnce);
            }, idx * 200);
          });
        } else {
          sendImage(
            imagepath,
            typeof caption === 'string' ? caption : undefined,
            isViewOnce
          );
        }
      } else {
        const singleCaption = Array.isArray(caption) ? caption[0] : caption;
        sendImage(
          imagepath,
          typeof singleCaption === 'string' ? singleCaption : undefined,
          isViewOnce
        );
      }
      return;
    }

    navigation.navigate('MediaCaption', {
      localImage: Array.isArray(imagepath) ? imagepath[0] : imagepath,
      localImages: Array.isArray(imagepath) ? imagepath : [imagepath],
      isViewOnce,
      viewOnceEnabled,
      onSubmitCaption: (_imagePath, _caption, _isViewOnce) => {
        onPressImageSend(_imagePath, _caption, _isViewOnce);
      },
    });
  };

  const localImagesPathsToContent = (
    paths: string[],
    caption?: string,
    isViewOnce?: boolean
  ) => {
    return paths.map((url) => ({
      url,
      type: 'image' as const,
      caption,
      isViewOnce,
    }));
  };

  const sendImage = (
    localImagePath: string | string[],
    caption?: string,
    isViewOnce?: boolean
  ) => {
    const content = Array.isArray(localImagePath)
      ? localImagesPathsToContent(localImagePath, caption, isViewOnce)
      : [
          {
            url: localImagePath,
            type: 'image' as const,
            caption: caption,
            isViewOnce: isViewOnce,
          },
        ];

    if (
      hasReply &&
      replyDetails.message.type === 'povReply' &&
      replyDetails.message.sendStatus === 'sending'
    ) {
      const message = createPovReplyMessage({
        meta: { ...replyDetails.message.meta },
        content: content,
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
          content: content,
          senderId: selfUserId,
          type: 'mediaReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
          width: CHAT_BUBBLE_WIDTH,
        })
      : createMediaMessage({
          content: content,
          senderId: selfUserId,
          type: 'media',
          width: CHAT_BUBBLE_WIDTH,
        });
    if (onSendMessage) onSendMessage(message.messageId);

    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Photo Sent',
      properties: {
        type: isViewOnce ? 'view_once' : 'save_in_chat',
        no_of_photos: content.length,
      },
    });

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
          ...getCommonProperties(),
          source: 'chatroom',
        },
      });
    }
  }, [getCommonProperties, showNudge]);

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
            <ImageSendButton
              withCaption
              multiplePhotosEnabled={multiplePhotosEnabled}
              viewOnceEnabled={viewOnceEnabled}
              onSend={onPressImageSend}
            />
            <Show when={!isBotChatroom}>
              <GifSendButton
                chatRoomId={chatRoomId}
                reply={replyDetails.message}
                selfUserId={selfUserId}
                onClearProfileSctionReply={onClearProfileSctionReply}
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
        {coachButtonVariant === 'B' ? (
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
    </View>
  );
};

export default memo(InputBox);
