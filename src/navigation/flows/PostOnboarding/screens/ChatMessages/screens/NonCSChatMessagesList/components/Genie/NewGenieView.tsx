import * as Haptics from 'expo-haptics';

import {
  AI_THINKING_LOTTIE,
  RETRY_SUGESSTION_KEY,
  SHOW_LANGUAGE_SELECTION_KEY,
  SUGESSTION_KEY,
} from './constants';
import {
  ActionType,
  AiListHeaderProps,
  AskAiBottomSheetProps,
  AskAiLanguageBottomSheetProps,
  FooterViewProps,
  NewGenieViewProps,
} from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  LayoutAnimation,
  Platform,
  Pressable,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BotIcon,
  BottomModal,
  BottomModalRef,
  Chip,
  CopyIcon,
  CrossIcon,
  LockIcon,
  PrimaryButton,
  RefreshIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { BotType, GenieMessageModel } from '@api/v1/chat/send/types';
import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import ReAnimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import { cleanText, getMessageModel } from '@utils/utility';
import {
  getDynamicCopyCopilotStyles,
  getPlatformSpecificStyles,
  getRetryButtonStyles,
  styles,
} from './styles';
import {
  useChatMessagesQuery,
  useFetchInitData,
  useOtherUserDetailsQuery,
} from '@hooks';
import {
  useCreateGenieChatRoomMutation,
  useGetGenieLanguage,
  useSendGenieMessageMutation,
  useSetGenieLanguage,
} from '@hooks/genie';

import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';
import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { GenieMessageModelRaw } from '@api/v1/chat/send/types';
import { ImageSendButton } from '../../../../components';
import { LinearGradient } from 'expo-linear-gradient';
import MagicWand from '@components/oasis/Icon/MagicWand';
import { Message } from '@types';
import { NavigationProp } from '../../types';
import firestore from '@react-native-firebase/firestore';
import { flushSync } from 'react-dom';
import { getSessionId } from '@hooks/genie/createSingleReadQuery';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import { useGenieChatMessagesQuery } from '@hooks/genie/useGenieMessagesQuery';
import { useNavigation } from '@react-navigation/native';

const THRESHOLD_MESSAGES = 20;
// Enable LayoutAnimation on Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const NewGenieView = forwardRef<
  {
    getMessages: () => Message[];
    onActionSelected: (type: ActionType) => void;
  },
  NewGenieViewProps
>(
  (
    {
      onCopyMessage,
      chatRoomId,
      lastMessage,
      selfId,
      selectedTab,
      otherUserData,
      avatarUrl,
      selectedMessage,
      actionType,
      messageId,
      clearAiHelperCallback,
    },
    ref
  ) => {
    const askAiLanguageBottomSheetRef = useRef<BottomModalRef>(undefined);

    useImperativeHandle(ref, () => ({
      getMessages: () => aiMessages?.pages?.flat() || [],
      onActionSelected: onActionSelected,
    }));

    const { data: fullOtherUserData } = useOtherUserDetailsQuery({
      userId: otherUserData?.userId || 0,
    });
    const [notRepliedToPreviousMesssage, setNotRepliedToPreviousMesssage] =
      useState(false);
    const [createdChatRoomId, setCreatedChatRoomId] = useState<string>('');
    const {
      data: aiMessages,
      hasNextPage,
      fetchNextPage,
      isFetching,
      isLoading,
      lastUserMessage,
    } = useGenieChatMessagesQuery({ chatRoomId: createdChatRoomId });
    const createChatRoomMutation = useCreateGenieChatRoomMutation();
    const [lastMessageDetails, setLastMessageDetails] =
      useState<GenieMessageModel | null>(null);
    const flatListRef = useRef<FlatList>(null);
    const { mutate: sendGenieMessageMutation } = useSendGenieMessageMutation();
    const { mutate: setGenieLanguageMutation, isLoading: isSettingLanguage } =
      useSetGenieLanguage();
    const [coordinates, setCoordinates] = useState<{
      pageX: number;
      pageY: number;
      height: number;
      width: number;
    }>({ pageX: 0, pageY: 0, height: 0, width: 0 });
    const [copyCopilotChild, setCopyCopilotChild] = useState(null); // eslint-disable-line
    const [showAskAiBottomSheet, setShowAskAiBottomSheet] = useState(false);
    const [showCopyCopilot, setShowCopyCopilot] = useState(false);
    const messagesRef = useRef({});
    const sessionId = useRef<string>('');
    const { data: genieLanguageData } = useGetGenieLanguage();
    const opacity = useRef(new Animated.Value(0)).current;
    const showSelectLanguageSheetRef = useRef(false);
    const afterLanguageChangeCallback = useRef<() => void>(() => {});
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
    const [showRetryHint, setShowRetryHint] = useState(false);
    const [showNormalHint, setShowNormalHint] = useState(false);
    const {
      data: chatMessages,
      isLoading: isLoadingChatMessages,
      hasNextPage: hasNextPageChatMessages,
      fetchNextPage: fetchNextPageChatMessages,
    } = useChatMessagesQuery({
      chatRoomId,
      enabled: false,
    });
    const topChatMessages = useMemo(() => {
      return chatMessages?.pages?.flat() || [];
    }, [chatMessages]);
    useEffect(() => {
      if (
        hasNextPageChatMessages &&
        !isLoadingChatMessages &&
        topChatMessages.length < THRESHOLD_MESSAGES
      ) {
        fetchNextPageChatMessages();
      }
    }, [
      hasNextPageChatMessages,
      fetchNextPageChatMessages,
      topChatMessages,
      isLoadingChatMessages,
    ]);
    const lastTextMessage = useMemo(() => {
      return topChatMessages.find(
        (message) => message?.type === 'text' && message?.senderId != selfId
      );
    }, [selfId, topChatMessages]);
    useEffect(() => {
      if (genieLanguageData?.languages?.length > 0) {
        setSelectedLanguages(genieLanguageData?.languages);
      }
    }, [genieLanguageData]);
    useEffect(() => {
      AsyncStorage.getItem(SHOW_LANGUAGE_SELECTION_KEY).then((value) => {
        if (!value) {
          showSelectLanguageSheetRef.current = true;
        }
      });
    }, []);
    const disableLanguageSelectionForNextTime = useCallback(async () => {
      showSelectLanguageSheetRef.current = false;
      AsyncStorage.setItem(SHOW_LANGUAGE_SELECTION_KEY, 'false');
    }, []);
    const messages = useMemo(() => {
      return aiMessages?.pages?.flat() || [];
    }, [aiMessages]);

    const prevMessagesLength = useRef(0);

    // Trigger smooth animation when new messages are added
    useEffect(() => {
      const currentLength = messages.length;
      if (currentLength > prevMessagesLength.current) {
        LayoutAnimation.configureNext({
          duration: 300,
          create: {
            type: LayoutAnimation.Types.easeInEaseOut,
            property: LayoutAnimation.Properties.opacity,
          },
          update: {
            type: LayoutAnimation.Types.easeInEaseOut,
          },
        });
      }
      prevMessagesLength.current = currentLength;
    }, [lastMessageDetails, messages.length, selfId]);
    const sendMessage = useCallback(
      (
        type: ActionType | null,
        isRetry: boolean = false,
        retryMessageId: string = '',
        retryCount?: number,
        header?: string,
        source?: 'long_press' | 'CTA',
        sectionType?: string,
        retryForGroupId?: string,
        requestId?: string,
        media?: {
          image_url: string;
          image_caption: string;
        }[]
      ) => {
        console.log('retryForGroupId', retryForGroupId);
        if (!type) return;
        if (header) {
          header = cleanText(header);
        }
        if (showSelectLanguageSheetRef.current) {
          askAiLanguageBottomSheetRef.current?.present();
          disableLanguageSelectionForNextTime();
          afterLanguageChangeCallback.current = () =>
            sendMessage(
              type,
              isRetry,
              retryMessageId,
              retryCount,
              header,
              source,
              sectionType
            );
          return;
        }
        let message = '';
        let parentMessageId = '';
        AsyncStorage.getItem(SUGESSTION_KEY).then((res) => {
          let suggestionCount = parseInt(res || '0') || 0;
          suggestionCount = suggestionCount + 1;
          AsyncStorage.setItem(SUGESSTION_KEY, suggestionCount.toString());
        });
        if (isRetry && retryMessageId) {
          AsyncStorage.getItem(RETRY_SUGESSTION_KEY).then((res) => {
            let retryCount = parseInt(res || '0') || 0;
            retryCount = retryCount + 1;
            AsyncStorage.setItem(RETRY_SUGESSTION_KEY, retryCount.toString());
          });
          const retryMessageIdIndex = messages.findIndex(
            (message) => message?.messageId === retryMessageId
          );
          const latestUserMessageIndex = messages.findIndex(
            (message) => message?.sender === selfId
          );
          const indexDiff = latestUserMessageIndex - retryMessageIdIndex;
          switch (type) {
            case ActionType.START_CONVERSATION:
              message = `Retry and suggest fresh conversation starter ideas similar to option ${indexDiff}`;
              break;
            case ActionType.REPLY_TO_MESSAGE:
              message = `Retry and suggest fresh ideas on how to reply to ${otherUserData?.firstName} recent text`;
              break;
            default:
              message = `Retry and suggest fresh ${
                header?.toLowerCase() || 'profile'
              } based text ideas for ${otherUserData?.firstName} profile`;
          }
          parentMessageId = retryMessageId;
        } else {
          switch (type) {
            case ActionType.START_CONVERSATION:
              message =
                'Hey, can you suggest conversation starter ideas for ' +
                otherUserData?.firstName;
              break;
            case ActionType.PERSONALIZE_TEXT:
              message = `Can you suggest personalised text ideas for ${otherUserData?.firstName} profile`;
              break;
            case ActionType.EXPLAIN_MESSAGE:
              message = `I didn’t understand the selected message. Can you explain it in simple words?`;
              parentMessageId =
                messageId ||
                selectedMessage?.messageId ||
                lastTextMessage?.messageId ||
                lastMessage?.messageId ||
                '';
              break;
            case ActionType.REPLY_TO_MESSAGE:
              message = `Can you suggest a few ideas on how to reply to ${otherUserData?.firstName} recent text`;
              parentMessageId =
                messageId ||
                selectedMessage?.messageId ||
                lastTextMessage?.messageId ||
                lastMessage?.messageId ||
                '';
              break;
            default:
              break;
          }
        }
        setTimeout(() => {
          if (isRetry) {
            retryCount = retryCount ? retryCount + 1 : 1;
          }
          const messageWithModel = getMessageModel(
            message,
            type as BotType,
            selfId || 0,
            parentMessageId,
            chatRoomId,
            createdChatRoomId,
            sessionId.current,
            otherUserData?.userId || 0,
            retryCount,
            sectionType,
            media
          );

          sendGenieMessageMutation({
            otherUserId: otherUserData?.userId || 0,
            message: messageWithModel,
            botType: type as BotType,
            chatRoomId: createdChatRoomId,
            messageId: messageWithModel.message_id,
            parentMessageId: parentMessageId,
            isRetry: isRetry,
            retryForGroupdId: retryForGroupId,
            requestId: requestId,
          });
          setLastMessageDetails(transformGenieMessage(messageWithModel));
          setTimeout(() => {
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
          }, 100);
          clearAiHelperCallback?.();
        }, 500);
        if (isRetry) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.DATING_COACH_V2,
            eventName: 'Retry Button',
            properties: {
              flow: type,
              category: header || '',
              source,
              retries: retryCount ? retryCount + 1 : 1,
            },
          });
        }
      },
      [
        chatRoomId,
        clearAiHelperCallback,
        createdChatRoomId,
        disableLanguageSelectionForNextTime,
        lastMessage?.messageId,
        lastTextMessage?.messageId,
        messageId,
        messages,
        otherUserData?.firstName,
        otherUserData?.userId,
        selectedMessage?.messageId,
        selfId,
        sendGenieMessageMutation,
      ]
    );
    const closeAskAiBottomSheet = useCallback(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowAskAiBottomSheet(false);
      });
    }, [opacity]);
    useEffect(() => {
      if (actionType && messageId) {
        switch (actionType) {
          case AIHelperCallbackEnum.EXPLAIN_TEXT:
            sendMessage(ActionType.EXPLAIN_MESSAGE);
            break;
          case AIHelperCallbackEnum.REPLY_TO_MESSAGE:
            sendMessage(ActionType.REPLY_TO_MESSAGE);
            break;
        }
      } else if (actionType) {
        if (actionType == AIHelperCallbackEnum.PERSONALIZE_TEXT) {
          sendMessage(ActionType.PERSONALIZE_TEXT);
        }
      }
      closeAskAiBottomSheet();
    }, [actionType, closeAskAiBottomSheet, messageId, sendMessage]);

    const navigation = useNavigation<NavigationProp>();
    const onSendImage = useCallback(
      (imagepath: string) => {
        navigation.navigate('MediaCaption', {
          localImage: imagepath,
          onSubmitCaption: (newPath, caption) => {
            const finalPath =
              (Array.isArray(newPath) ? newPath[0] : newPath) || '';
            const finalCaption =
              (Array.isArray(caption) ? caption[0] : caption) || '';
            AnalyticsManager.logEvent({
              eventType: EventEnum.DATING_COACH_V2,
              eventName: 'Image Send',
              properties: {
                caption: finalCaption,
              },
            });
            sendMessage(
              ActionType.IMAGE_MESSAGE,
              false,
              '',
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              [
                {
                  image_url: finalPath,
                  image_caption: finalCaption,
                },
              ]
            );
          },
        });
      },
      [navigation, sendMessage]
    );

    const openAskAiBottomSheet = useCallback(() => {
      setShowAskAiBottomSheet(true);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [opacity]);

    useEffect(() => {
      if (selectedTab == 1 && !messages?.length && !isLoading) {
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
          openAskAiBottomSheet();
        }, 1000);
      }
    }, [selectedTab, isLoading, openAskAiBottomSheet, messages]);

    useEffect(() => {
      try {
        if (lastTextMessage && lastTextMessage.senderId != selfId) {
          setNotRepliedToPreviousMesssage(true);
        }
      } catch (e) {
        console.log(e);
      }
    }, [lastTextMessage, selfId]);

    useEffect(() => {
      if (!createdChatRoomId) return;
      const getLastMessageDetails = async () => {
        try {
          const snapshot = await firestore()
            .collection('genie-chatrooms')
            .doc(createdChatRoomId)
            .get();

          if (snapshot && snapshot.exists()) {
            const chatroomData = snapshot.data();
            if (chatroomData?.last_message_details) {
              const lastMessageRaw =
                chatroomData.last_message_details as GenieMessageModelRaw;
              const lastMessageDetails = transformGenieMessage(lastMessageRaw);
              setLastMessageDetails(lastMessageDetails);
            }
          }
        } catch (error) {
          console.error('Error fetching last message details:', error);
        }
      };

      getLastMessageDetails();

      const chatroomRef = firestore()
        .collection('genie-chatrooms')
        .doc(createdChatRoomId);
      const unsubscribe = chatroomRef.onSnapshot((doc) => {
        if (!doc || !doc.exists()) return;

        const chatroomData = doc.data();
        if (!chatroomData) return;

        if (chatroomData?.last_message_details) {
          const lastMessageRaw =
            chatroomData.last_message_details as GenieMessageModelRaw;
          const lastMessageDetails = transformGenieMessage(lastMessageRaw);
          setLastMessageDetails(lastMessageDetails);
        }
      });

      return () => {
        unsubscribe();
      };
    }, [createdChatRoomId]);
    const createGenieChatRoom = useCallback(async () => {
      try {
        const result = await createChatRoomMutation.mutateAsync({
          matchChatRoomId: chatRoomId,
        });

        if (result?.chatroom_id) {
          flushSync(() => {
            setCreatedChatRoomId(result.chatroom_id);
          });
          const _sessionId = await getSessionId(result?.chatroom_id);
          sessionId.current = _sessionId || '';
          return result.chatroom_id;
        }
        return null;
      } catch (error) {
        console.error('Error creating genie chat room:', error);
        return null;
      }
    }, [chatRoomId, createChatRoomMutation]);
    const askAiBottomSheetRef = useRef<number>(null);
    const onActionSelected = useCallback(
      (type: ActionType) => {
        if (askAiBottomSheetRef.current) {
          clearTimeout(askAiBottomSheetRef.current);
        }
        askAiBottomSheetRef.current = setTimeout(async () => {
          closeAskAiBottomSheet();
          await createGenieChatRoom();
          sendMessage(type);
          AnalyticsManager.logEvent({
            eventType: EventEnum.DATING_COACH_V2,
            eventName: 'Option Selected',
            properties: {
              flow: type,
            },
          });
        }, 500);
      },
      [closeAskAiBottomSheet, createGenieChatRoom, sendMessage]
    );
    const keyExtractor = useCallback((item: GenieMessageModel) => {
      return item.messageId;
    }, []);
    const copyMessageAndSendEvent = useCallback(
      (
        text: string,
        source: 'CTA' | 'long_press',
        type?: string,
        header?: string,
        suggestionId?: string,

        requestId?: string,
        responseGroupId?: string,
        groupClass?: string
      ) => {
        AnalyticsManager.logEvent({
          eventType: EventEnum.DATING_COACH_V2,
          eventName: 'Copy Button',
          properties: {
            source,
            flow: type,
            category: cleanText(header || ''),
            suggestionId,
            requestId,
            responseGroupId,
            groupClass,
          },
        });
        onCopyMessage?.(
          text,
          suggestionId,
          requestId,
          responseGroupId,
          groupClass
        );
      },
      [onCopyMessage]
    );
    //we may need this later
    /*const longPressHandler = useCallback((ref, copyCopilotChild) => {
      Keyboard.dismiss();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => {
        if (ref) {
          ref.measure((_, __, width, height, pageX, pageY) => {
            setCoordinates({ pageX, pageY: pageY - 150, width, height });
            setCopyCopilotChild(copyCopilotChild);
            setShowCopyCopilot(true);
          });
        }
      }, 300);
    }, []);*/

    useEffect(() => {
      const getRetrySuggestion = async () => {
        const firstMessage = messages?.[0];
        if (firstMessage?.sender == selfId) {
          setShowRetryHint(false);
          setShowNormalHint(false);
          return;
        }
        const promises = [
          AsyncStorage.getItem(RETRY_SUGESSTION_KEY),
          AsyncStorage.getItem(SUGESSTION_KEY),
        ];
        let [retrySuggestion, normalSuggestion] = await Promise.all(promises);
        retrySuggestion = parseInt(retrySuggestion || '0') || 0;
        normalSuggestion = parseInt(normalSuggestion || '0') || 0;
        if (retrySuggestion < 1) {
          setShowRetryHint(true);
        } else {
          setShowRetryHint(false);
        }
        if (normalSuggestion <= 4) {
          setShowNormalHint(true);
        } else {
          setShowNormalHint(false);
        }
      };
      getRetrySuggestion();
    }, [messages, selfId]);
    const renderOtherUserMessage = useCallback(
      (item, index, isCopilotView = false) => {
        if (!item) {
          return null;
        }
        const isRetryDisabled =
          (item.retryCount && item.retryCount >= 3) ||
          (!!lastMessageDetails && lastMessageDetails?.sender == selfId) ||
          (item?.createdAt &&
            lastUserMessage?.createdAt &&
            item?.createdAt < lastUserMessage?.createdAt);
        const requestId = item?.requestId;
        switch (item.messageType) {
          case ActionType.START_CONVERSATION: {
            const messages = item?.content?.messages;
            const header = item?.content?.header;
            var text = item?.content?.messages[0]?.text; //eslint-disable-line
            const responseGroupId = item?.responseGroupId;

            const groupClass = item?.groupClass;
            if (!text) {
              return null;
            }
            return (
              <>
                <View style={styles.aiMessageTriangle}>
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={getPlatformSpecificStyles(Platform).aiMessageGradient}
                >
                  {!!header && (
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.primary.blueShadesBlue_1,
                        marginVertical: dimensions[2],
                      }}
                    >
                      {header}
                    </StyledText>
                  )}
                  <Pressable
                    ref={(ref) => (messagesRef.current[index] = ref)}
                    disabled={isCopilotView}
                    // onPress={() =>
                    //   copyMessageAndSendEvent(
                    //     text,
                    //     'CTA',
                    //     item.messageType,
                    //     '',
                    //     suggestionId,
                    //     requestId,
                    //     responseGroupId,
                    //     groupClass
                    //   )
                    // }
                  >
                    {messages.map((message, index) => {
                      return (
                        <Pressable
                          key={`${message.text} || ''
                        
                        }`}
                          style={{ marginTop: index ? dimensions[3] : 0 }}
                          onPress={() =>
                            copyMessageAndSendEvent(
                              message.text,
                              'CTA',
                              item.messageType,
                              '',
                              message.suggestionId,
                              requestId,
                              responseGroupId,
                              groupClass
                            )
                          }
                        >
                          <TouchableOpacity
                            style={styles.copyButton}
                            onPress={() =>
                              copyMessageAndSendEvent(
                                message.text,
                                'CTA',
                                item.messageType,
                                '',
                                message.suggestionId,
                                requestId,
                                responseGroupId,
                                groupClass
                              )
                            }
                          >
                            <CopyIcon
                              color={colors.primary.yaleBlue}
                              size={dimensions[3]}
                            />
                          </TouchableOpacity>

                          <View style={styles.messageContent}>
                            <StyledText
                              style={styles.messageText}
                              variant="b2-m"
                            >
                              {message.text}
                            </StyledText>
                          </View>
                        </Pressable>
                      );
                    })}
                    <View style={{ marginTop: dimensions[3] }}>
                      <TouchableOpacity
                        disabled={isRetryDisabled}
                        style={
                          getRetryButtonStyles(isRetryDisabled).retryButton
                        }
                        onPress={() => {
                          sendMessage(
                            item.messageType,
                            true,
                            item.messageId,
                            item.retryCount,
                            item.header,
                            'CTA',
                            item.content?.sectionType || '',
                            responseGroupId,
                            requestId
                          );
                        }}
                      >
                        <RefreshIcon
                          size={dimensions[3]}
                          color={
                            isRetryDisabled
                              ? colors.typography.blueDisabled
                              : colors.primary.yaleBlue
                          }
                        />
                        <StyledText
                          variant="b2-m"
                          style={
                            getRetryButtonStyles(isRetryDisabled)
                              .retryButtonText
                          }
                        >
                          Retry
                        </StyledText>
                      </TouchableOpacity>
                    </View>
                  </Pressable>
                </View>
              </>
            );
          }

          case ActionType.PERSONALIZE_TEXT: {
            var header = item?.content?.header; //eslint-disable-line
            var messages = item?.content?.messages; //eslint-disable-line

            const responseGroupId = item?.responseGroupId;
            // const requestId = item?.requestId;
            const groupClass = item?.groupClass;
            if (!messages?.length) {
              return null;
            }
            return (
              <>
                <View
                  style={{
                    position: 'absolute',
                    left: 2.2,
                    top: 11.8 / 2,
                    zIndex: 1,
                  }}
                >
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={{
                    marginVertical: dimensions[1.5],
                    borderWidth: 1,
                    borderColor: colors.background.greyish,
                    padding: dimensions[3],
                    margin: dimensions[3],
                    backgroundColor: colors.background.greyish,
                    maxWidth: Dimensions.get('window').width * 0.8,
                    alignSelf: 'flex-start',
                    borderRadius: borderRadii.md,
                    borderTopLeftRadius: 0,
                  }}
                >
                  <Pressable
                    ref={(ref) => (messagesRef.current[index] = ref)}
                    disabled={isCopilotView}
                  >
                    <StyledText
                      style={{ color: colors.primary.blueShadesBlue_1 }}
                      variant="b2-m"
                    >
                      {header}
                    </StyledText>
                    <View style={{ marginTop: dimensions[3] }}>
                      {messages.map((message, index) => {
                        return (
                          <TouchableOpacity
                            key={`${message.text}-${index}-${
                              message.subHeader || ''
                            }`}
                            style={{
                              marginTop: index ? dimensions[2] : 0,
                              backgroundColor: colors.background.lightGreyish,
                              padding: dimensions[2],
                              borderRadius: borderRadii.sm,
                              paddingRight: dimensions[4],
                            }}
                            onPress={() =>
                              copyMessageAndSendEvent(
                                message.text,
                                'CTA',
                                item.messageType,
                                header,
                                message.suggestionId,
                                requestId,
                                responseGroupId,
                                groupClass
                              )
                            }
                          >
                            <TouchableOpacity
                              style={{
                                position: 'absolute',
                                top: -dimensions[1],
                                right: -dimensions[1],
                                zIndex: 1,
                                backgroundColor:
                                  colors.greenShades.gShadesGreen_9,
                                width: dimensions[5],
                                height: dimensions[5],
                                borderRadius: borderRadii.full,
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              onPress={() =>
                                copyMessageAndSendEvent(
                                  message.text,
                                  'CTA',
                                  item.messageType,
                                  item.header,
                                  message.suggestionId,
                                  requestId,
                                  responseGroupId,
                                  groupClass
                                )
                              }
                            >
                              <CopyIcon
                                color={colors.primary.yaleBlue}
                                size={dimensions[3]}
                              />
                            </TouchableOpacity>
                            <StyledText
                              style={{ color: colors.primary.blueShadesBlue_0 }}
                              variant="b2-m"
                            >
                              {message.text}
                            </StyledText>
                          </TouchableOpacity>
                        );
                      })}
                      <View style={{ marginTop: dimensions[3] }}>
                        <TouchableOpacity
                          disabled={isRetryDisabled}
                          style={{
                            alignSelf: 'flex-end',
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: dimensions[2],
                            borderWidth: 1,
                            borderColor: isRetryDisabled
                              ? colors.typography.blueDisabled
                              : colors.primary.yaleBlue,
                            borderRadius: borderRadii.lg,
                            paddingVertical: dimensions[1],
                          }}
                          onPress={() => {
                            sendMessage(
                              item.messageType,
                              true,
                              item.messageId,
                              item.retryCount,
                              item.content?.header,
                              'CTA',
                              item.content?.sectionType || '',
                              responseGroupId,
                              requestId
                            );
                          }}
                        >
                          <RefreshIcon
                            size={dimensions[3]}
                            color={
                              isRetryDisabled
                                ? colors.typography.blueDisabled
                                : colors.primary.yaleBlue
                            }
                          />
                          <StyledText
                            variant="b2-m"
                            style={{
                              color: isRetryDisabled
                                ? colors.typography.blueDisabled
                                : colors.primary.yaleBlue,
                              marginLeft: dimensions[1],
                            }}
                          >
                            Retry
                          </StyledText>
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View />
                  </Pressable>
                </View>
              </>
            );
          }
          case ActionType.EXPLAIN_MESSAGE: {
            var header = item?.content?.header; //eslint-disable-line
            var messages = item?.content?.messages; //eslint-disable-line

            if (!messages?.length) {
              return null;
            }
            return (
              <>
                <View
                  style={{
                    position: 'absolute',
                    left: 2.2,
                    top: 11.8 / 2,
                    zIndex: 1,
                  }}
                >
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={{
                    marginVertical: dimensions[1.5],
                    borderWidth: 1,
                    borderColor: colors.background.greyish,
                    padding: dimensions[2],
                    margin: dimensions[3],
                    backgroundColor: colors.background.greyish,
                    maxWidth: Dimensions.get('window').width * 0.8,
                    alignSelf: 'flex-start',
                    borderRadius: borderRadii.md,
                    borderTopLeftRadius: 0,
                  }}
                >
                  <Pressable
                    ref={(ref) => (messagesRef.current[index] = ref)}
                    disabled={isCopilotView}
                  >
                    {!!header && (
                      <StyledText
                        style={{ color: colors.primary.blueShadesBlue_1 }}
                        variant="b2-m"
                      >
                        {header}
                      </StyledText>
                    )}
                    <View>
                      {messages.map((message, index) => {
                        return (
                          <View
                            key={`${message.text}-${index}-${
                              message.subHeader || ''
                            }`}
                            style={{
                              marginTop: index ? dimensions[4] : 0,
                              borderRadius: borderRadii.sm,
                              paddingRight: dimensions[4],
                              // backgroundColor: colors.background.lightGreyish,
                              padding: dimensions[2],
                            }}
                          >
                            {!!message.subHeader && (
                              <StyledText
                                variant="b2-m"
                                style={{
                                  color: colors.primary.blueShadesBlue_1,
                                }}
                              >
                                {message.subHeader}
                              </StyledText>
                            )}
                            <View style={{ height: dimensions[2] }} />
                            <StyledText
                              style={{ color: colors.primary.blueShadesBlue_0 }}
                              variant="b2-m"
                            >
                              {message.text}
                            </StyledText>
                          </View>
                        );
                      })}
                    </View>
                    <View />
                  </Pressable>
                </View>
              </>
            );
          }
          case ActionType.REPLY_TO_MESSAGE: {
            var header = item?.content?.header; //eslint-disable-line
            var messages = item?.content?.messages; //eslint-disable-line
            const responseGroupId = item?.responseGroupId;
            const groupClass = item?.groupClass;
            if (!messages?.length) {
              return null;
            }
            return (
              <>
                <View
                  style={{
                    position: 'absolute',
                    left: 2.2,
                    top: 11.8 / 2,
                    zIndex: 1,
                  }}
                >
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={{
                    marginVertical: dimensions[1.5],
                    borderWidth: 1,
                    borderColor: colors.background.greyish,
                    padding: dimensions[3],
                    margin: dimensions[3],
                    backgroundColor: colors.background.greyish,
                    maxWidth: Dimensions.get('window').width * 0.8,
                    alignSelf: 'flex-start',
                    borderRadius: borderRadii.md,
                    borderTopLeftRadius: 0,
                  }}
                >
                  <Pressable
                    ref={(ref) => (messagesRef.current[index] = ref)}
                    disabled={isCopilotView}
                  >
                    {!!header && (
                      <StyledText
                        style={{ color: colors.primary.blueShadesBlue_1 }}
                        variant="b2-m"
                      >
                        {header}
                      </StyledText>
                    )}
                    <View>
                      {messages.map((message, index) => {
                        if (!message) {
                          return null;
                        }
                        return (
                          <TouchableOpacity
                            key={`${message.text}-${index}-${
                              message.subHeader || ''
                            }`}
                            style={{
                              backgroundColor: colors.background.lightGreyish,
                              padding: dimensions[2],
                              marginTop: index ? dimensions[2] : dimensions[3],
                              borderRadius: borderRadii.sm,
                              paddingRight: dimensions[4],
                            }}
                            onPress={() =>
                              copyMessageAndSendEvent(
                                message.text,
                                'CTA',
                                item.messageType,
                                header,
                                message.suggestionId,
                                requestId,
                                responseGroupId,
                                groupClass
                              )
                            }
                          >
                            <TouchableOpacity
                              style={{
                                position: 'absolute',
                                top: -dimensions[1],
                                right: -dimensions[1],
                                zIndex: 1,
                                backgroundColor:
                                  colors.greenShades.gShadesGreen_9,
                                width: dimensions[5],
                                height: dimensions[5],
                                borderRadius: borderRadii.full,
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              onPress={() =>
                                copyMessageAndSendEvent(
                                  message.text,
                                  'CTA',
                                  item.messageType,
                                  item.header,
                                  message.suggestionId,
                                  requestId,
                                  responseGroupId,
                                  groupClass
                                )
                              }
                            >
                              <CopyIcon
                                color={colors.primary.yaleBlue}
                                size={dimensions[3]}
                              />
                            </TouchableOpacity>
                            {!!message.subHeader && (
                              <StyledText
                                variant="b2-m"
                                style={{
                                  color: colors.primary.blueShadesBlue_1,
                                }}
                              >
                                {message.subHeader}
                              </StyledText>
                            )}

                            <StyledText
                              style={{ color: colors.primary.blueShadesBlue_0 }}
                              variant="b2-m"
                            >
                              {message.text}
                            </StyledText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <View />
                    <View style={{ marginTop: dimensions[3] }}>
                      <TouchableOpacity
                        disabled={isRetryDisabled}
                        style={{
                          alignSelf: 'flex-end',
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: dimensions[2],
                          borderWidth: 1,
                          borderColor: isRetryDisabled
                            ? colors.typography.blueDisabled
                            : colors.primary.yaleBlue,
                          borderRadius: borderRadii.lg,
                          paddingVertical: dimensions[1],
                        }}
                        onPress={() => {
                          sendMessage(
                            item.messageType,
                            true,
                            item.messageId,
                            item.retryCount,
                            item.header,
                            'CTA',
                            item.content?.sectionType || '',
                            responseGroupId,
                            requestId
                          );
                        }}
                      >
                        <RefreshIcon
                          size={dimensions[3]}
                          color={
                            isRetryDisabled
                              ? colors.typography.blueDisabled
                              : colors.primary.yaleBlue
                          }
                        />
                        <StyledText
                          variant="b2-m"
                          style={{
                            color: isRetryDisabled
                              ? colors.typography.blueDisabled
                              : colors.primary.yaleBlue,
                            marginLeft: dimensions[1],
                          }}
                        >
                          Retry
                        </StyledText>
                      </TouchableOpacity>
                    </View>
                  </Pressable>
                </View>
              </>
            );
          }
          /*case ActionType.IMAGE_MESSAGE: {
            var media = item?.content?.media; //eslint-disable-line
            if (!media?.length) {
              return null;
            }
            const imageUrl = media?.[0]?.imageUrl;
            const imageCaption = media?.[0]?.imageCaption;
            return (
              <>
                <View
                  style={{
                    position: 'absolute',
                    left: 2.2,
                    top: 11.8 / 2,
                    zIndex: 1,
                  }}
                >
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={{
                    marginVertical: dimensions[1.5],
                    borderWidth: 1,
                    borderColor: colors.background.greyish,
                    padding: dimensions[2],
                    margin: dimensions[3],
                    backgroundColor: colors.background.greyish,
                    maxWidth: Dimensions.get('window').width * 0.8,
                    alignSelf: 'flex-start',
                    borderRadius: borderRadii.md,
                    borderTopLeftRadius: 0,
                  }}
                >
                  <View style={{ marginBottom: dimensions[2] }}>
                    <FastImage
                      resizeMode="cover"
                      source={{ uri: imageUrl }}
                      style={{
                        width: dimensions[60],
                        aspectRatio: 1,
                        borderRadius: borderRadii.sm,
                      }}
                    />
                    {!!imageCaption && (
                      <StyledText
                        variant="b2-m"
                        style={{
                          color: colors.primary.blueShadesBlue_0,
                          marginTop: dimensions[1],
                        }}
                      >
                        {imageCaption}
                      </StyledText>
                    )}
                  </View>
                </View>
              </>
            );
          }*/
          case ActionType.TEXT_MESSAGE: {
            const messages = item?.content?.messages; //eslint-disable-line
            const message = messages?.[0]?.text;
            if (!message) {
              return null;
            }
            return (
              <>
                <View
                  style={{
                    position: 'absolute',
                    left: 2.2,
                    top: 11.8 / 2,
                    zIndex: 1,
                  }}
                >
                  {isCopilotView ? (
                    <Image
                      source={require('@assets/images/darkArrow.webp')}
                      style={{
                        width: dimensions[3],
                        height: dimensions[3],
                        marginTop: 0.2,
                      }}
                    />
                  ) : (
                    <LeftAngleTriangle2 size={dimensions[3.5]} />
                  )}
                </View>
                <View
                  style={{
                    marginVertical: dimensions[1.5],
                    borderWidth: 1,
                    borderColor: colors.background.greyish,
                    padding: dimensions[2],
                    margin: dimensions[3],
                    backgroundColor: colors.background.greyish,
                    maxWidth: Dimensions.get('window').width * 0.8,
                    alignSelf: 'flex-start',
                    borderRadius: borderRadii.md,
                    borderTopLeftRadius: 0,
                  }}
                >
                  <StyledText variant="b2-m">{message}</StyledText>
                </View>
              </>
            );
          }
          default:
            return null;
        }
      },
      [
        copyMessageAndSendEvent,
        lastMessageDetails,
        lastUserMessage?.createdAt,
        selfId,
        sendMessage,
      ]
    );
    useEffect(() => {
      createGenieChatRoom();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const renderItem = useCallback(
      ({ item, index }) => {
        if (!item) return null;
        const { content } = item;
        const isLastMessage = index === 0;

        const messageContent = (
          <View style={styles.messageContainer}>
            {item.sender == selfId && <View style={styles.flexSpacer} />}
            {item.sender == selfId ? (
              <Pressable
                style={[
                  styles.userMessageContainer,
                  { padding: content?.media ? dimensions[2] : dimensions[3] },
                ]}
              >
                <View style={styles.userMessageTriangle}>
                  <RightAngleTriangle
                    color={colors.background.white}
                    size={dimensions[3]}
                  />
                </View>
                {content?.media?.map(
                  (m: { imageUrl: string; imageCaption: string }) => (
                    <View key={m.imageUrl}>
                      <FastImage
                        resizeMode="cover"
                        source={{ uri: m.imageUrl }}
                        style={{
                          borderRadius: borderRadii.sm,
                          width: 220,
                          height: 306,
                        }}
                      />
                      {!!m.imageCaption && (
                        <StyledText
                          variant="b2-m"
                          style={{
                            color: colors.typography.vampireBlack,
                            marginTop: dimensions[2],
                          }}
                        >
                          {m.imageCaption}
                        </StyledText>
                      )}
                    </View>
                  )
                )}
                {content?.messages?.map(({ text }: { text: string }) =>
                  text.length > 0 ? (
                    <StyledText
                      key={text}
                      style={{ color: colors.typography.vampireBlack }}
                      variant="b2-m"
                    >
                      {text}
                    </StyledText>
                  ) : null
                )}
              </Pressable>
            ) : (
              renderOtherUserMessage(item, index)
            )}
            {item.sender != selfId && <View style={{ flex: 1 }} />}
          </View>
        );

        if (isLastMessage && !!lastMessageDetails) {
          return (
            <AnimatedView key={item.messageId}>{messageContent}</AnimatedView>
          );
        }

        return messageContent;
      },
      [lastMessageDetails, renderOtherUserMessage, selfId]
    );

    const onPressImageUpload = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_V2,
        eventName: 'Image Upload',
      });
    }, []);

    const onLangugageSave = useCallback(async () => {
      if (
        selectedLanguages &&
        selectedLanguages.length > 0 &&
        setGenieLanguageMutation
      ) {
        setGenieLanguageMutation(
          { languages: selectedLanguages },
          {
            onSuccess: () => {
              typeof afterLanguageChangeCallback.current === 'function' &&
                afterLanguageChangeCallback.current();
              askAiLanguageBottomSheetRef.current?.dismiss();
            },
            onError: (error) => {
              console.error('Failed to set genie language:', error);
            },
          }
        );
        AnalyticsManager.logEvent({
          eventType: EventEnum.DATING_COACH_V2,
          eventName: 'Save Language',
          properties: {
            first_time_user: 'yes',
          },
        });
      }
    }, [selectedLanguages, setGenieLanguageMutation]);
    const onEndReached = useCallback(() => {
      if (hasNextPage && !isFetching) {
        fetchNextPage();
      }
    }, [fetchNextPage, hasNextPage, isFetching]);
    const getFooterFallback = useCallback(() => {
      if (!lastMessageDetails) {
        return null;
      }
      if (
        showRetryHint &&
        lastMessageDetails?.messageType !== ActionType.EXPLAIN_MESSAGE
      ) {
        return (
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.blueDivText,
              marginLeft: dimensions[4],
              marginVertical: dimensions[3],
            }}
          >
            Try
            <StyledText
              style={{ color: colors.primary.blueShadesBlue_1 }}
              variant="c1-m"
            >
              {' retry 🔄 '}
            </StyledText>
            for more suggestions
          </StyledText>
        );
      }
      if (showNormalHint) {
        return (
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.blueDivText,
              marginLeft: dimensions[4],
              marginVertical: dimensions[3],
            }}
          >
            <StyledText
              style={{ color: colors.primary.blueShadesBlue_1 }}
              variant="c1-m"
            >
              “Ask Dating Coach”{' '}
            </StyledText>
            for other questions
          </StyledText>
        );
      }

      return <View />;
    }, [lastMessageDetails, showNormalHint, showRetryHint]);
    return (
      <View style={styles.container}>
        <FlatList
          ref={flatListRef}
          inverted
          contentContainerStyle={styles.flatListContentContainer}
          data={messages}
          initialNumToRender={10}
          keyExtractor={keyExtractor}
          keyboardShouldPersistTaps="handled"
          maxToRenderPerBatch={20}
          removeClippedSubviews={Platform.OS === 'android'}
          renderItem={renderItem}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          windowSize={10}
          ListFooterComponent={
            messages.length ? (
              <AiListHeader
                avatarUrl={avatarUrl}
                otherUserData={otherUserData}
              />
            ) : (
              <View />
            )
          }
          ListHeaderComponent={
            <Show
              fallback={getFooterFallback()}
              when={
                !!lastMessageDetails && lastMessageDetails?.sender == selfId
              }
            >
              <LottieAnimatedView />
            </Show>
          }
          maintainVisibleContentPosition={{
            minIndexForVisible: 0,
            autoscrollToTopThreshold: 100,
          }}
          onEndReached={onEndReached}
        />

        <AskAiLanguageBottomSheet
          ref={askAiLanguageBottomSheetRef}
          isSettingLanguage={isSettingLanguage}
          selectedLanguages={selectedLanguages}
          onLanguageListChage={setSelectedLanguages}
          onLangugageSave={onLangugageSave}
        />
        {!!showAskAiBottomSheet && (
          <LinearGradient
            end={{ x: 0.5, y: 1 }}
            locations={[0, 0.1464, 0.3021, 0.65, 1]}
            start={{ x: 0.5, y: 0 }}
            colors={[
              'rgba(7, 39, 63, 0.2208)',
              'rgba(7, 39, 63, 0.368)',
              'rgba(7, 39, 63, 0.552)',
              'rgba(5, 25, 40, 0.782)',
              'rgba(4, 20, 32, 0.92)',
            ]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1000,
            }}
          >
            {!!messages.length && (
              <BlurView
                experimentalBlurMethod="dimezisBlurView"
                intensity={Platform.OS === 'ios' ? 10 : 1}
                tint="default"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: -1,
                }}
              />
            )}
            <Animated.View
              pointerEvents="box-none"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
                opacity: opacity,
              }}
            >
              <AskAiBottomSheet
                avatarUrl={avatarUrl}
                chatRoomId={chatRoomId}
                disableOverlayPress={messages.length === 0}
                lastMessage={lastMessage}
                lastTextMessage={lastTextMessage}
                notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                otherUserData={fullOtherUserData}
                onActionSelected={onActionSelected}
                onDismiss={closeAskAiBottomSheet}
              />
            </Animated.View>
          </LinearGradient>
        )}

        <FooterView
          chatRoomId={chatRoomId}
          closeAskAiBottomSheet={closeAskAiBottomSheet}
          openAskAiBottomSheet={openAskAiBottomSheet}
          disabled={
            !!lastMessageDetails && lastMessageDetails?.sender == selfId
          }
          onPressImageUpload={onPressImageUpload}
          onSendImage={onSendImage}
        />
        {!!showCopyCopilot && (
          <Pressable
            style={styles.copyCopilotOverlay}
            onPress={() => {
              setCoordinates({ pageX: 0, pageY: 0, height: 0, width: 0 });
              setShowCopyCopilot(false);
            }}
          >
            <View
              style={
                getDynamicCopyCopilotStyles(coordinates, copyCopilotChild)
                  .copyCopilotContainer
              }
            >
              <TouchableOpacity
                style={styles.copyCopilotButton}
                onPress={() => {
                  setShowCopyCopilot(false);
                  let copyStr = copyCopilotChild?.content?.header || '';
                  const messages = copyCopilotChild?.content?.messages;
                  if (copyStr) {
                    copyStr += ' ';
                  }
                  messages.forEach((message) => {
                    copyStr += message.subHeader || '';
                    copyStr += ' ';
                    copyStr += message.text || '';
                    copyStr += ' ';
                  });
                  copyMessageAndSendEvent(copyStr, 'long_press');
                }}
              >
                <StyledText>Copy</StyledText>
                <CopyIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              </TouchableOpacity>
              {copyCopilotChild?.messageType !== ActionType.EXPLAIN_MESSAGE && (
                <View style={styles.copyCopilotDivider} />
              )}
              {copyCopilotChild?.messageType !== ActionType.EXPLAIN_MESSAGE && (
                <TouchableOpacity
                  style={styles.copyCopilotButton}
                  onPress={() => {
                    setShowCopyCopilot(false);
                    sendMessage(
                      copyCopilotChild?.messageType,
                      true,
                      copyCopilotChild?.messageId,
                      copyCopilotChild?.retryCount,
                      copyCopilotChild?.header,
                      'long_press',
                      copyCopilotChild?.content?.sectionType || ''
                    );
                  }}
                >
                  <StyledText>Retry</StyledText>
                  <RefreshIcon
                    color={colors.primary.yaleBlue}
                    size={dimensions[3]}
                  />
                </TouchableOpacity>
              )}
            </View>
            <View
              style={
                getDynamicCopyCopilotStyles(coordinates, copyCopilotChild)
                  .copyCopilotMessageContainer
              }
            >
              {renderOtherUserMessage(copyCopilotChild, Math.random(), true)}
            </View>
          </Pressable>
        )}
      </View>
    );
  }
);
const LottieAnimatedView = React.memo(() => {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, 300);
  }, [opacity]);
  return (
    <Animated.View style={{ opacity: opacity }}>
      <AnimatedLottieView
        autoPlay
        renderMode="HARDWARE"
        resizeMode="cover"
        source={{ uri: AI_THINKING_LOTTIE }}
        style={{
          height: 68 * 1.02,
          width: 176 * 1.02,
          marginBottom: dimensions[3],
        }}
      />
    </Animated.View>
  );
});
const AiListHeader = React.memo(
  ({ otherUserData, avatarUrl }: AiListHeaderProps) => {
    return (
      <View
        style={{
          width: '100%',
          marginTop: dimensions[3],
          marginBottom: dimensions[1.5],
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={{ uri: avatarUrl }}
            style={{
              width: dimensions[5],
              height: dimensions[5],
              borderRadius: borderRadii.full,
            }}
          />
          <View
            style={{
              padding: dimensions[1],
              borderRadius: dimensions[4],
              marginLeft: dimensions[1] * -1,
              backgroundColor: colors.background.white,
            }}
          >
            <BotIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          </View>
          {!!otherUserData?.firstName && (
            <>
              <View style={{ width: dimensions[1] }} />
              <View
                style={{
                  paddingHorizontal: dimensions[2],
                  paddingVertical: dimensions[0.5],
                  overflow: 'hidden',
                  borderRadius: borderRadii.md,
                }}
              >
                <BlurView
                  intensity={20}
                  tint="dark"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: -1,
                  }}
                />
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="b2-m"
                >
                  For {otherUserData.firstName}
                </StyledText>
              </View>
            </>
          )}
        </View>
        <View
          style={{
            paddingVertical: dimensions[2],
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: dimensions[3],
            backgroundColor: colors.primary.blueShadesBlue_10,
            marginHorizontal: dimensions[4],
            borderRadius: borderRadii.sm,
          }}
        >
          <LockIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          <View style={{ width: dimensions[1] }} />
          <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
            This AI chatroom is visible only to you
          </StyledText>
        </View>
      </View>
    );
  }
);

const FooterView = React.memo(
  ({
    openAskAiBottomSheet,
    disabled,
    chatRoomId,
    onSendImage,
    onPressImageUpload,
  }: FooterViewProps) => {
    return (
      <View style={styles.footerWrap}>
        <View style={styles.galleryButton}>
          <ImageSendButton
            multiplePhotosEnabled={false}
            viewOnceEnabled={false}
            onPress={onPressImageUpload}
            onSend={(localImagePath) => {
              const path = Array.isArray(localImagePath)
                ? localImagePath[0]
                : localImagePath;
              if (path) onSendImage?.(path);
            }}
          />
          {disabled ? <View style={styles.overlay} /> : null}
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={disabled}
          hitSlop={dimensions[3]}
          style={{
            flex: 1,
            height: 44,
            backgroundColor: colors.background.white,
            borderRadius: borderRadii.md,
            borderWidth: 2,
            borderColor: disabled
              ? colors.divider.dividerBlueDiv
              : colors.primary.yaleBlue,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            openAskAiBottomSheet();
            AnalyticsManager.logEvent({
              eventType: EventEnum.DATING_COACH_V2,
              eventName: ' Ask Schmooze AI',
              properties: {
                chatRoomId,
              },
            });
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/chat-screen/dating-coach.webp')}
            style={{ height: 20, aspectRatio: 1, opacity: disabled ? 0.5 : 1 }}
          />
          <View style={{ width: dimensions[1] }} />
          <StyledText
            variant="h4"
            style={{
              color: disabled
                ? colors.divider.dividerBlueDiv
                : colors.primary.yaleBlue,
            }}
          >
            Ask Dating Coach
          </StyledText>
        </TouchableOpacity>
      </View>
    );
  }
);

const ROTATION_DURATION = 16000;
const AskAiBottomSheet = React.memo(
  ({
    notRepliedToPreviousMesssage,
    onActionSelected,
    disableOverlayPress,
    onDismiss,
    otherUserData,
    avatarUrl,
    lastTextMessage,
    chatRoomId,
  }: AskAiBottomSheetProps) => {
    const rotation = useSharedValue(0);
    useEffect(() => {
      rotation.value = withRepeat(
        withTiming(360, {
          duration: ROTATION_DURATION,
          easing: Easing.linear,
        }),
        -1, // Infinite loop
        false // No reverse
      );
    }, [rotation]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ rotate: `${rotation.value}deg` }],
    }));

    const getPossessivePronoun = useCallback(() => {
      const gender = (
        otherUserData?.otherUserProfile?.gender || ''
      ).toLowerCase();
      if (gender === 'male') return 'his';
      if (gender === 'female') return 'her';
      return 'their';
    }, [otherUserData?.otherUserProfile?.gender]);

    const getObjectPronoun = useCallback(() => {
      const gender = (
        otherUserData?.otherUserProfile?.gender || ''
      ).toLowerCase();
      if (gender === 'male') return 'him';
      if (gender === 'female') return 'her';
      return 'them';
    }, [otherUserData?.otherUserProfile?.gender]);

    return (
      <Pressable
        disabled={disableOverlayPress}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, top: 0 }}
        onPress={onDismiss}
      >
        <View
          style={{
            position: 'absolute',
            left: dimensions[4],
            right: dimensions[4],
            bottom: 20,
            backgroundColor: colors.background.white,
            borderRadius: borderRadii.md,
          }}
        >
          <View style={{ padding: dimensions[4] }}>
            <View
              style={{
                alignSelf: 'center',
                alignItems: 'center',
                height: 198,
                overflow: 'hidden',
                marginBottom: dimensions[6],
                padding: dimensions[3],
                gap: 10,
              }}
            >
              <FastImage
                resizeMode="stretch"
                source={require('@images/chat-screen/dating-coach-bg.webp')}
                style={styles.bgWrap}
              />
              <ReAnimated.View
                style={[
                  animatedStyle,
                  {
                    position: 'absolute',
                    left: -32,
                    top: -48,
                    height: 112,
                    aspectRatio: 1,
                  },
                ]}
              >
                <FastImage
                  source={require('@images/chat-screen/dc-seal.webp')}
                  style={styles.bgWrap}
                />
              </ReAnimated.View>

              <FastImage
                source={require('@images/chat-screen/dating-coach.webp')}
                style={{ height: 96, aspectRatio: 1 }}
              />
              <FastImage
                resizeMode="contain"
                source={require('@images/chat-screen/hi-riya.webp')}
                style={{ height: 18, width: 140 }}
              />
              <StyledText style={styles.text} variant="b2-m">
                {`I can help you craft messages and connect better with ${otherUserData?.otherUserProfile.firstName}`}
              </StyledText>
            </View>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <FastImage
                source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                style={styles.heartDivider}
              />
              <StyledText variant="h4">I can help you with</StyledText>
              <FastImage
                source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                style={styles.heartDivider}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: dimensions[6],
                width: '100%',
              }}
            >
              <LinearGradient
                colors={['#E1EDF4', '#BDD5E5']}
                locations={[0, 1]}
                style={{
                  padding: 1.2,
                  borderRadius: borderRadii.md,
                  maxWidth: '48%',
                }}
              >
                <TouchableOpacity
                  style={{
                    height: 130,
                    borderRadius: 15,
                    padding: dimensions[4],
                    backgroundColor: colors.primary.blueShadesBlue_11,
                  }}
                  onPress={() =>
                    onActionSelected?.(ActionType.START_CONVERSATION)
                  }
                >
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="b1-m"
                  >
                    Start a conversation
                  </StyledText>
                  <View style={{ flex: 1, alignItems: 'space-between' }}>
                    <View style={{ flex: 1 }} />
                    <MagicWand
                      showBackground
                      fillColor={colors.background.white}
                      strokeColor={colors.background.white}
                    />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
              <View style={{ width: dimensions[4] }} />
              <LinearGradient
                colors={['#E1EDF4', '#BDD5E5']}
                locations={[0, 1]}
                style={{
                  padding: 1.2,
                  borderRadius: borderRadii.md,
                  maxWidth: '48%',
                }}
              >
                <TouchableOpacity
                  style={{
                    height: 130,
                    borderRadius: 15,
                    padding: dimensions[4],
                    backgroundColor: colors.primary.blueShadesBlue_11,
                  }}
                  onPress={() =>
                    onActionSelected?.(ActionType.PERSONALIZE_TEXT)
                  }
                >
                  <StyledText
                    style={{ color: colors.primary.yaleBlue }}
                    variant="b1-m"
                  >
                    {`Personalize text for ${getObjectPronoun()}`}
                  </StyledText>
                  <View style={{ flex: 1, alignItems: 'space-between' }}>
                    <View style={{ flex: 1 }} />
                    <MagicWand
                      showBackground
                      fillColor={colors.background.white}
                      strokeColor={colors.background.white}
                    />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: dimensions[4],
                width: '100%',
              }}
            >
              <LinearGradient
                colors={['#E1EDF4', '#BDD5E5']}
                locations={[0, 1]}
                style={{
                  padding: notRepliedToPreviousMesssage ? 1.2 : 0,
                  borderRadius: borderRadii.md,
                  maxWidth: '48%',
                }}
              >
                <TouchableOpacity
                  disabled={!notRepliedToPreviousMesssage}
                  style={{
                    height: 130,
                    borderRadius: 15,
                    padding: dimensions[4],
                    backgroundColor: notRepliedToPreviousMesssage
                      ? colors.primary.blueShadesBlue_11
                      : colors.background.white,
                    borderWidth: notRepliedToPreviousMesssage ? 0 : 1.2,
                    borderColor: colors.divider.dividerWhiteDiv,
                  }}
                  onPress={() => onActionSelected?.(ActionType.EXPLAIN_MESSAGE)}
                >
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: notRepliedToPreviousMesssage
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv,
                    }}
                  >
                    {`Explain ${getPossessivePronoun()} message`}
                  </StyledText>

                  <View style={{ flex: 1, alignItems: 'space-between' }}>
                    <View style={{ flex: 1 }} />
                    <MagicWand
                      showBackground
                      backgroundColor={
                        notRepliedToPreviousMesssage
                          ? colors.primary.yaleBlue
                          : colors.primary.blueShadesBlue_10
                      }
                      fillColor={
                        notRepliedToPreviousMesssage
                          ? colors.background.white
                          : colors.divider.dividerBlueDiv
                      }
                      strokeColor={
                        notRepliedToPreviousMesssage
                          ? colors.background.white
                          : colors.divider.dividerBlueDiv
                      }
                    />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
              <View style={{ width: dimensions[4] }} />
              <LinearGradient
                colors={['#E1EDF4', '#BDD5E5']}
                locations={[0, 1]}
                style={{
                  padding: notRepliedToPreviousMesssage ? 1.2 : 0,
                  borderRadius: borderRadii.md,
                  maxWidth: '48%',
                }}
              >
                <TouchableOpacity
                  disabled={!notRepliedToPreviousMesssage}
                  style={{
                    height: 130,
                    borderRadius: 15,
                    padding: dimensions[4],
                    backgroundColor: notRepliedToPreviousMesssage
                      ? colors.primary.blueShadesBlue_11
                      : colors.background.white,
                    borderWidth: notRepliedToPreviousMesssage ? 0 : 1.2,
                    borderColor: colors.divider.dividerWhiteDiv,
                  }}
                  onPress={() =>
                    onActionSelected?.(ActionType.REPLY_TO_MESSAGE)
                  }
                >
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: notRepliedToPreviousMesssage
                        ? colors.primary.yaleBlue
                        : colors.divider.dividerBlueDiv,
                    }}
                  >
                    {`Reply to ${getPossessivePronoun()} message`}
                  </StyledText>
                  {!!notRepliedToPreviousMesssage && !!lastTextMessage && (
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <FastImage
                        source={{ uri: avatarUrl }}
                        style={{
                          width: dimensions[5],
                          height: dimensions[5],
                          borderRadius: borderRadii.full,
                          marginRight: dimensions[1],
                          marginTop: dimensions[2],
                        }}
                      />
                      <StyledText
                        numberOfLines={1}
                        variant="c1-m"
                        style={{
                          color: colors.typography.tDisabled,
                          marginTop: dimensions[1],
                          maxWidth: '75%',
                        }}
                      >
                        {lastTextMessage?.content}
                      </StyledText>
                    </View>
                  )}
                  <View style={{ flex: 1, alignItems: 'space-between' }}>
                    <View style={{ flex: 1 }} />
                    <MagicWand
                      showBackground
                      backgroundColor={
                        notRepliedToPreviousMesssage
                          ? colors.primary.yaleBlue
                          : colors.primary.blueShadesBlue_10
                      }
                      fillColor={
                        notRepliedToPreviousMesssage
                          ? colors.background.white
                          : colors.divider.dividerBlueDiv
                      }
                      strokeColor={
                        notRepliedToPreviousMesssage
                          ? colors.background.white
                          : colors.divider.dividerBlueDiv
                      }
                    />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
          {/* {!disableOverlayPress && (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                borderRadius: borderRadii.lg,
                borderWidth: 1,
                borderColor: colors.primary.yaleBlue,
                paddingHorizontal: dimensions[2.5],
                paddingVertical: dimensions[2],
                margin: dimensions[4],
                alignItems: 'center',
                justifyContent: 'center',
                alignSelf: 'center',
                backgroundColor: colors.primary.blueShadesBlue_11,
              }}
              onPress={() => {
                onDismiss();
                AnalyticsManager.logEvent({
                  eventType: EventEnum.DATING_COACH_V2,
                  eventName: 'Close Button',
                  properties: {
                    chatRoomId: chatRoomId,
                  },
                });
              }}
            >
              <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
              <View style={{ width: dimensions[2] }} />
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b1-m"
              >
                Close
              </StyledText>
            </TouchableOpacity>
          )} */}
          {!disableOverlayPress && (
            <View
              style={{
                position: 'absolute',
                right: -dimensions[2],
                top: -dimensions[2],
              }}
            >
              <TopNavIconButton
                withBackground
                colorScheme="white"
                icon={<CrossIcon color={colors.primary.yaleBlue} />}
                size="sm"
                onPress={() => {
                  onDismiss();
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.DATING_COACH_V2,
                    eventName: 'Close Button',
                    properties: {
                      chatRoomId: chatRoomId,
                    },
                  });
                }}
              />
            </View>
          )}
        </View>
      </Pressable>
    );
  }
);

const AskAiLanguageBottomSheet = React.memo(
  ({
    ref,
    onLanguageListChage,
    selectedLanguages,
    onLangugageSave,
    isSettingLanguage,
  }: AskAiLanguageBottomSheetProps) => {
    const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
      select: (data) => data.frequentlySelectedLanguages,
    });
    return (
      <BottomModal ref={ref}>
        <View
          style={{
            paddingHorizontal: dimensions[4],
            paddingTop: dimensions[52 / 4],
            paddingBottom: dimensions[25],
          }}
        >
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={{
              position: 'absolute',
              top: -40,
              height: 80,
              aspectRatio: 1,
              alignSelf: 'center',
            }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FastImage
              source={require('@assets/images/user-profile-edit-screen/language.webp')}
              style={{
                width: dimensions[4],
                height: dimensions[4],
                marginRight: dimensions[2],
              }}
            />
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
              Which languages do you talk in?
            </StyledText>
          </View>
          <View
            style={{
              marginTop: dimensions[4],
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            {frequentlySelectedLanguages.map((language) => {
              const isSelected = selectedLanguages?.includes(language);
              return (
                <Chip
                  key={language}
                  isSelected={isSelected || false}
                  label={language}
                  onPress={() => {
                    if (
                      language?.toLowerCase() === 'english' &&
                      selectedLanguages?.findIndex(
                        (lang) => lang?.toLowerCase() === 'english'
                      ) !== -1
                    ) {
                      return;
                    }
                    if (
                      selectedLanguages &&
                      selectedLanguages?.length >= 2 &&
                      selectedLanguages?.findIndex(
                        (lang) =>
                          lang?.toLowerCase() === language?.toLowerCase()
                      ) === -1
                    ) {
                      return;
                    }
                    const newSelectedLanguages = selectedLanguages?.includes(
                      language
                    )
                      ? selectedLanguages.filter((lang) => lang != language)
                      : [...(selectedLanguages || []), language];
                    onLanguageListChage?.(newSelectedLanguages);
                  }}
                />
              );
            })}
          </View>
        </View>
        <View
          style={{
            alignSelf: 'center',
            bottom: dimensions[5],
            position: 'absolute',
            left: dimensions[5],
            right: dimensions[5],
          }}
        >
          <PrimaryButton
            iconPosition="right"
            isDisabled={isSettingLanguage || false}
            isLoading={isSettingLanguage || false}
            label="Save language"
            icon={
              <ArrowIcon color={colors.background.white} size={dimensions[4]} />
            }
            onPress={onLangugageSave}
          />
        </View>
      </BottomModal>
    );
  }
);

const AnimatedView = React.memo(
  ({ children }: { children: React.ReactNode }) => {
    const translateY = useRef(new Animated.Value(80)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, [translateY, opacity]);

    return (
      <Animated.View
        style={{
          transform: [{ translateY: translateY }],
          opacity: opacity,
        }}
      >
        {children}
      </Animated.View>
    );
  }
);

export default NewGenieView;
