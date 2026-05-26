import {
  ArrowDivider,
  ArrowIcon,
  BottomModal,
  BottomModalRef,
  Chip,
  CopyIcon,
  CrossIcon,
  ExplainIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import {
  MessageIcon,
  WriteIcon,
  DatingIdeasIcon,
} from '@components/oasis/Icon/OtherIcons';
import { ActionType, AskAiLanguageBottomSheetProps } from './types';
import { SHOW_LANGUAGE_SELECTION_KEY } from './constants';
import { useGenieEventParams } from '@hooks/genie';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions, textVariants } from '@foundation';
import { useFetchInitData, useOtherUserDetailsQuery } from '@hooks';
import {
  useCreateGenieChatRoomMutation,
  useGetGenieLanguage,
  useSendGenieMessageMutation,
  useSetGenieLanguage,
} from '@hooks/genie';
import { useGenieChatMessagesQuery } from '@hooks/genie/useGenieMessagesQuery';
import {
  clearSessionId,
  getSessionId,
} from '@hooks/genie/createSingleReadQuery';
import {
  BotType,
  GenieMessageModel,
  GenieMessageModelRaw,
} from '@api/v1/chat/send/types';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Reanimated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { ImageSendButton } from '../../../../components';
import { NewGenieViewProps } from './types';
import { getMessageModel } from '@utils/utility';
import { InfiniteData } from '@tanstack/react-query';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Message } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  styles,
  SHIMMER_DARK,
  SHIMMER_LIGHT,
  BOT_BUBBLE_BG,
  userBubbleStyle,
} from './styles';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export type GeneiV2Ref = {
  getMessages: () => GenieMessageModel[];
};

type FirebaseChatMessage = {
  sender: number;
  created_at: number;
  message_id?: string;
};

const GnieV2 = forwardRef<GeneiV2Ref, NewGenieViewProps>(
  (
    {
      avatarUrl,
      onClose,
      chatRoomId,
      lastMessage,
      onCopyMessage,
      otherUserData,
      selfId,
      actionType,
      messageId,
      clearAiHelperCallback,
      source,
      logGeneiDebuggingEvent,
    },
    ref
  ) => {
    const [replyMessage, setReplyMessage] = useState<GenieMessageModel | null>(
      null
    );
    const [selectedNestedMessage, setSelectedNestedMessage] = useState<
      GenieMessageModel['content']['messages'][number] | null
    >(null);
    const windowHeight = Dimensions.get('window').height;
    const maxSheetHeight = windowHeight * 0.8;
    const [inputBoxHeight, setInputBoxHeight] = useState(80);
    const maxListHeight = maxSheetHeight - inputBoxHeight;
    const inputBoxHeightDebounceRef = useRef<ReturnType<
      typeof setTimeout
    > | null>(null);
    const onInputBoxLayout = useCallback(
      (e: { nativeEvent: { layout: { height: number } } }) => {
        const height = e.nativeEvent.layout.height;
        if (inputBoxHeightDebounceRef.current)
          clearTimeout(inputBoxHeightDebounceRef.current);
        inputBoxHeightDebounceRef.current = setTimeout(
          () => setInputBoxHeight(height),
          500
        );
      },
      []
    );
    const { bottom: safeAreaBottom } = useSafeAreaInsets();
    const bottomOffset = useRef(new Animated.Value(0)).current;
    const [keyboardVisible, setKeyboardVisible] = useState(false);
    const [createdChatRoomId, setCreatedChatRoomId] = useState('');
    const sessionId = useRef('');

    const askAiLanguageBottomSheetRef = useRef<BottomModalRef>(undefined);
    const { mutate: setGenieLanguageMutation, isLoading: isSettingLanguage } =
      useSetGenieLanguage();
    const { data: genieLanguageData } = useGetGenieLanguage();
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
    const showSelectLanguageSheetRef = useRef(false);
    const afterLanguageChangeCallback = useRef<() => void>(() => {});

    const { data: fullOtherUserData } = useOtherUserDetailsQuery({
      userId: otherUserData?.userId ?? 0,
    });
    const gender = (
      fullOtherUserData?.otherUserProfile?.gender ?? ''
    ).toLowerCase();
    const objectPronoun =
      gender === 'male' ? 'him' : gender === 'female' ? 'her' : 'them';
    const possessivePronoun =
      gender === 'male' ? 'his' : gender === 'female' ? 'her' : 'their';

    const interactionFlow = useRef<string>('');
    const isSendingActionRef = useRef(false);
    const viewType = useRef<'grid' | 'chip' | 'none'>('none');
    const chatInputRef = useRef<{ focus: () => void }>(null);
    const { logGenieEvent, getCommonProperties } = useGenieEventParams({
      chatRoomId,
      selfId,
      otherUserId: otherUserData?.userId,
      source,
      interactionFlow,
      viewType,
    });

    const handleCopyMessage = useCallback(
      (
        text: string,
        suggestionId?: string,
        requestId?: string,
        responseGroupId?: string,
        groupClass?: string,
        tabName?: string
      ) => {
        logGenieEvent(
          'Copy Button',
          {
            suggestionId,
            requestId,
            responseGroupId,
            groupClass,
            category: tabName,
          },
          EventEnum.DATING_COACH_V2
        );
        onCopyMessage?.(
          text,
          suggestionId,
          requestId,
          responseGroupId,
          groupClass
        );
      },
      [logGenieEvent, onCopyMessage]
    );

    const createChatRoomMutation = useCreateGenieChatRoomMutation();
    const { mutate: sendGenieMessageMutation, isLoading } =
      useSendGenieMessageMutation({
        onSuccess: (data, variables) => {
          if (variables.botType === 'IMAGE_MESSAGE') {
            logGenieEvent(
              'Image Response',
              {
                text_added_with_image:
                  variables.message.content?.media?.[0]?.image_caption,
                response_text: data?.content?.messages?.[0]?.text, //its not availble for now
              },
              EventEnum.DATING_COACH_V2
            );
          }
        },
      });
    const {
      data: aiMessages,
      hasNextPage,
      fetchNextPage,
      isFetchingNextPage,
    } = useGenieChatMessagesQuery({
      chatRoomId: createdChatRoomId,
    });
    const [lastMessageDetails, setLastMessageDetails] =
      useState<GenieMessageModel | null>(null);

    const [lastOtherMessage, setLastOtherMessage] =
      useState<FirebaseChatMessage | null>(null);

    const messages = useMemo(
      () => (aiMessages?.pages?.flat() ?? []) as GenieMessageModel[],
      [aiMessages]
    );
    const hasMessages = messages.length > 0;

    useImperativeHandle(ref, () => ({
      getMessages: () => messages,
    }));
    useEffect(() => {
      const init = async () => {
        try {
          logGeneiDebuggingEvent?.();
          const result = await createChatRoomMutation.mutateAsync({
            matchChatRoomId: chatRoomId,
          });
          if (result?.chatroom_id) {
            setCreatedChatRoomId(result.chatroom_id);
            const _sessionId = await getSessionId(result.chatroom_id);
            sessionId.current = _sessionId || '';
          }
        } catch (e) {
          console.error('GeneiV2: failed to create genie chatroom', e);
        }
      };
      init();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatRoomId]);
    const queryClient = useQueryClient();
    const [isFakeLoading, setIsFakeLoading] = useState(false);
    const [selectedTabIndex, setSelectedTabIndex] = useState(0);

    useEffect(() => {
      if (genieLanguageData?.languages?.length > 0) {
        setSelectedLanguages(genieLanguageData.languages);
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
      }
    }, [selectedLanguages, setGenieLanguageMutation]);

    const handleGiveMore = useCallback(
      (
        tabName: string,
        _remainingMessages: GenieMessageModel['content']['messages'],
        allTabs: NonNullable<GenieMessageModel['content']['tabs']>,
        key?: number
      ) => {
        if (!createdChatRoomId) return;
        const queryKey = QueryKeyGenerator.GenieChatMessages(createdChatRoomId);
        const ts = Date.now();
        const fakeUserMsg: GenieMessageModel = {
          messageId: `fake-give-more-user-${ts}`,
          messageType: 'CONVERSATION_STARTER_V2',
          createdAt: ts,
          updatedAt: ts,
          content: {
            header: '',
            messages: [{ text: `More ${tabName}`, subHeader: '' }],
            casual: [],
            adventure: [],
            vibe: [],
          },
          sender: selfId ?? 1,
          parentMessageId: '',
          otherUserId: otherUserData?.userId ?? 0,
        };
        queryClient.setQueryData<InfiniteData<Message[]>>(queryKey, (data) => {
          if (!data) return data;
          const [firstPage, ...rest] = data.pages;
          return {
            ...data,
            pages: [[fakeUserMsg, ...(firstPage ?? [])], ...rest],
          };
        });
        setIsFakeLoading(true);
        logGenieEvent(
          'Generate More Button',
          { dating_coach_source: source, category: tabName },
          EventEnum.DATING_COACH_V2
        );
        setTimeout(() => {
          const ts2 = Date.now();
          const fakeBotMsg: GenieMessageModel = {
            messageId: `fake-give-more-bot-${ts2}${key ? `key-${key}` : ''}`,
            messageType: 'CONVERSATION_STARTER_V2',
            createdAt: ts2,
            updatedAt: ts2,
            content: {
              header: '',
              messages: [],
              casual: [],
              adventure: [],
              vibe: [],
              tabs: allTabs,
            },
            sender: 0,
            parentMessageId: '',
            otherUserId: otherUserData?.userId ?? 0,
          };
          queryClient.setQueryData<InfiniteData<Message[]>>(
            queryKey,
            (data) => {
              if (!data) return data;
              const [firstPage, ...rest] = data.pages;
              return {
                ...data,
                pages: [[fakeBotMsg, ...(firstPage ?? [])], ...rest],
              };
            }
          );
          setIsFakeLoading(false);
        }, 5000);
      },
      [
        createdChatRoomId,
        selfId,
        otherUserData?.userId,
        queryClient,
        logGenieEvent,
        source,
      ]
    );

    const handleGiveMoreReply = useCallback(
      (
        remainingMessages: GenieMessageModel['content']['messages'],
        messageType: BotType
      ) => {
        if (!createdChatRoomId) return;
        const queryKey = QueryKeyGenerator.GenieChatMessages(createdChatRoomId);
        const ts = Date.now();
        const fakeUserMsg: GenieMessageModel = {
          messageId: `fake-reply-user-${ts}`,
          messageType,
          createdAt: ts,
          updatedAt: ts,
          content: {
            header: '',
            messages: [{ text: 'More reply suggestions', subHeader: '' }],
            casual: [],
            adventure: [],
            vibe: [],
          },
          sender: selfId ?? 1,
          parentMessageId: '',
          otherUserId: otherUserData?.userId ?? 0,
        };
        queryClient.setQueryData<InfiniteData<Message[]>>(queryKey, (data) => {
          if (!data) return data;
          const [firstPage, ...rest] = data.pages;
          return {
            ...data,
            pages: [[fakeUserMsg, ...(firstPage ?? [])], ...rest],
          };
        });
        logGenieEvent(
          'Generate More Button',
          { dating_coach_source: source },
          EventEnum.DATING_COACH_V2
        );
        setIsFakeLoading(true);
        setTimeout(() => {
          const ts2 = Date.now();
          const fakeBotMsg: GenieMessageModel = {
            messageId: `fake-reply-bot-${ts2}`,
            messageType,
            createdAt: ts2,
            updatedAt: ts2,
            content: {
              header: '',
              messages: remainingMessages,
              casual: [],
              adventure: [],
              vibe: [],
            },
            sender: 0,
            parentMessageId: '',
            otherUserId: otherUserData?.userId ?? 0,
          };
          queryClient.setQueryData<InfiniteData<Message[]>>(
            queryKey,
            (data) => {
              if (!data) return data;
              const [firstPage, ...rest] = data.pages;
              return {
                ...data,
                pages: [[fakeBotMsg, ...(firstPage ?? [])], ...rest],
              };
            }
          );
          setIsFakeLoading(false);
        }, 5000);
      },
      [
        createdChatRoomId,
        queryClient,
        selfId,
        otherUserData?.userId,
        logGenieEvent,
        source,
      ]
    );

    useEffect(() => {
      if (!createdChatRoomId) return;
      const chatroomRef = firestore()
        .collection('genie-chatrooms')
        .doc(createdChatRoomId);
      const unsubscribe = chatroomRef.onSnapshot((doc) => {
        if (!doc || !doc.exists()) return;
        const chatroomData = doc.data();
        if (!chatroomData?.last_message_details) return;
        const lastMsgRaw =
          chatroomData.last_message_details as GenieMessageModelRaw;
        setLastMessageDetails(transformGenieMessage(lastMsgRaw));
      });
      return () => unsubscribe();
    }, [createdChatRoomId]);

    useEffect(() => {
      return () => {
        console.log(createdChatRoomId, '>>cleaning up genie chatroom');
        if (!createdChatRoomId) return;
        clearSessionId(createdChatRoomId);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.GenieChatMessages(createdChatRoomId),
        });
      };
    }, [createdChatRoomId, queryClient]);
    useEffect(() => {
      if (!selfId || !otherUserData?.userId) return;
      const chatsRef = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats');

      const unsubOther = chatsRef
        .where('sender', '==', otherUserData.userId)
        .orderBy('created_at', 'desc')
        .limit(1)
        .onSnapshot((snap) => {
          if (!snap.empty) {
            setLastOtherMessage(snap.docs[0].data() as FirebaseChatMessage);
          }
        });

      return () => {
        unsubOther();
      };
    }, [chatRoomId, selfId, otherUserData?.userId]);

    useEffect(() => {
      const showEvent =
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent =
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const showListener = Keyboard.addListener(showEvent, (e) => {
        setKeyboardVisible(true);
        Animated.timing(bottomOffset, {
          toValue: e.endCoordinates.height,
          duration: e.duration || 250,
          useNativeDriver: false,
        }).start();
      });

      const hideListener = Keyboard.addListener(hideEvent, (e) => {
        Animated.timing(bottomOffset, {
          toValue: 0,
          duration: e.duration || 250,
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (finished) setKeyboardVisible(false);
        });
      });

      return () => {
        showListener.remove();
        hideListener.remove();
      };
    }, [bottomOffset]);

    const notRepliedToPreviousMesssage = useMemo(() => {
      if (!lastOtherMessage) return false;
      return true;
    }, [lastOtherMessage]);
    const replyMessaagesRef = useRef<
      Array<{
        id: string;
        text: string;
        suggestionId?: string;
      }>
    >([]);
    const handleSend = (text: string, botType: BotType) => {
      if (!createdChatRoomId) return;
      if (showSelectLanguageSheetRef.current) {
        askAiLanguageBottomSheetRef.current?.present();
        disableLanguageSelectionForNextTime();
        afterLanguageChangeCallback.current = () => handleSend(text, botType);
        return;
      }

      const parentMessageId = replyMessage?.messageId ?? '';
      const suggestionId = selectedNestedMessage?.suggestionId ?? '';

      const messageModel = getMessageModel(
        text,
        botType,
        selfId ?? 0,
        parentMessageId,
        chatRoomId,
        createdChatRoomId,
        sessionId.current,
        otherUserData?.userId ?? 0,
        0,
        suggestionId || undefined
      );

      sendGenieMessageMutation({
        otherUserId: otherUserData?.userId ?? 0,
        message: messageModel,
        botType,
        chatRoomId: createdChatRoomId,
        messageId: messageModel.message_id,
        parentMessageId,
        isRetry: false,
      });

      // Clear reply message and selected nested message after sending
      interactionFlow.current = 'user_input';
      if (replyMessage && selectedNestedMessage) {
        replyMessaagesRef.current.push({
          id: parentMessageId,
          text: selectedNestedMessage?.text ?? '',
          suggestionId: selectedNestedMessage?.suggestionId,
        });
        setReplyMessage(null);
        setSelectedNestedMessage(null);
      }
      logGenieEvent(
        'Option Selected',
        {
          user_input_text: text,
          parent_message_id: parentMessageId,
        },
        EventEnum.DATING_COACH_V2
      );
    };

    const lastMessageRef = useRef(lastMessage);
    lastMessageRef.current = lastMessage;

    const handleSendAction = useCallback(
      (type: ActionType, parentMessageId?: string, ignoreEvent?: boolean) => {
        if (isLoading || isSendingActionRef.current) {
          return;
        }
        if (!createdChatRoomId || !type) return;
        if (showSelectLanguageSheetRef.current) {
          askAiLanguageBottomSheetRef.current?.present();
          disableLanguageSelectionForNextTime();
          afterLanguageChangeCallback.current = () =>
            handleSendAction(type, parentMessageId);
          return;
        }
        isSendingActionRef.current = true;
        const _parentMessageId =
          parentMessageId || lastOtherMessage?.message_id || '';
        let text = '';
        if (type === ActionType.REPLY_TO_MESSAGE) {
          interactionFlow.current = 'reply_to_message';
          text = `How to reply ${objectPronoun}?`;
        } else if (type === ActionType.CONVERSATION_STARTER_V2) {
          interactionFlow.current = 'start_a_conversation';
          text = 'Conversation starter';
        } else if (type === ActionType.EXPLAIN_MESSAGE) {
          interactionFlow.current = 'explain_message';
          text = `Explain ${possessivePronoun} message`;
        } else if (type === ActionType.PROFILE_SUMMARY) {
          interactionFlow.current = 'profile_summary';
          text = `${otherUserData?.firstName}'s profile summary`;
        } else if (type === ActionType.DATE_IDEAS) {
          interactionFlow.current = 'date_ideas';
          text = `Suggest some date ideas`;
        }
        const messageWithModel = getMessageModel(
          text,
          type as BotType,
          selfId || 0,
          _parentMessageId,
          chatRoomId,
          createdChatRoomId,
          sessionId.current,
          otherUserData?.userId || 0,
          0,
          undefined,
          undefined
        );
        sendGenieMessageMutation({
          botType: type,
          chatRoomId: createdChatRoomId,
          isRetry: false,
          message: messageWithModel,
          messageId: messageWithModel.message_id,
          otherUserId: otherUserData?.userId ?? 0,
          parentMessageId: _parentMessageId,
        });
        if (!ignoreEvent) {
          logGenieEvent(
            'Option Selected',
            undefined,
            EventEnum.DATING_COACH_V2
          );
        }
      },
      [
        chatRoomId,
        createdChatRoomId,
        isLoading,
        lastOtherMessage?.message_id,
        disableLanguageSelectionForNextTime,
        logGenieEvent,
        objectPronoun,
        otherUserData?.firstName,
        otherUserData?.userId,
        possessivePronoun,
        selfId,
        sendGenieMessageMutation,
      ]
    );

    useEffect(() => {
      if (!isLoading) {
        isSendingActionRef.current = false;
      }
    }, [isLoading]);

    useEffect(() => {
      if (!actionType || !createdChatRoomId || !messageId) return;
      const mapActionToType = {
        EXPLAIN_TEXT: ActionType.EXPLAIN_MESSAGE,
        REPLY_TO_MESSAGE: ActionType.REPLY_TO_MESSAGE,
      } as const;
      const mappedType =
        mapActionToType[actionType as keyof typeof mapActionToType];
      if (mappedType) {
        setTimeout(() => {
          handleSendAction(mappedType, messageId, true);
        }, 500);
        clearAiHelperCallback?.();
      }
    }, [
      actionType,
      createdChatRoomId,
      messageId,
      clearAiHelperCallback,
      handleSendAction,
    ]);

    const navigation = useNavigation<NavigationProp>();

    const handleSendImage = useCallback(
      (localImagePath: string) => {
        interactionFlow.current = 'send_image';
        if (isLoading) {
          return;
        }
        navigation.navigate('MediaCaption', {
          localImage: localImagePath,
          onSubmitCaption: (newPath, caption) => {
            if (!createdChatRoomId) return;
            const finalPath =
              (Array.isArray(newPath) ? newPath[0] : newPath) || '';
            const finalCaption =
              (Array.isArray(caption) ? caption[0] : caption) || '';
            const messageModel = getMessageModel(
              '',
              'IMAGE_MESSAGE' as BotType,
              selfId ?? 0,
              '',
              chatRoomId,
              createdChatRoomId,
              sessionId.current,
              otherUserData?.userId ?? 0,
              0,
              undefined,
              [{ image_url: finalPath, image_caption: finalCaption }]
            );
            sendGenieMessageMutation({
              botType: 'IMAGE_MESSAGE',
              chatRoomId: createdChatRoomId,
              isRetry: false,
              message: messageModel,
              messageId: messageModel.message_id,
              otherUserId: otherUserData?.userId ?? 0,
              parentMessageId: '',
            });
            logGenieEvent(
              'Image Shared',
              {
                text_added_with_image: finalCaption,
                user_input_text: finalCaption,
              },
              EventEnum.DATING_COACH_V2
            );
          },
        });
        logGenieEvent('Option Selected', undefined, EventEnum.DATING_COACH_V2);
      },
      [
        isLoading,
        navigation,
        logGenieEvent,
        createdChatRoomId,
        selfId,
        chatRoomId,
        otherUserData?.userId,
        sendGenieMessageMutation,
      ]
    );
    const onReplyToMessage = useCallback(
      (
        parentMessage: GenieMessageModel,
        nestedMessage: GenieMessageModel['content']['messages'][number]
      ) => {
        setReplyMessage(parentMessage);
        setSelectedNestedMessage(nestedMessage);
        setTimeout(() => {
          chatInputRef.current?.focus();
        }, 1000);
      },
      []
    );
    const handleEditButtonPress = useCallback(
      (
        text: string,
        suggestionId?: string,
        requestId?: string,
        responseGroupId?: string,
        groupClass?: string,
        tabName?: string
      ) => {
        logGenieEvent(
          'Edit Button',
          {
            user_input_text: text,
            suggestion_id: suggestionId,
            request_id: requestId,
            response_group_id: responseGroupId,
            category: groupClass,
            category: tabName,
            dating_coach_source: source,
            response_type: 'edit',
          },
          EventEnum.DATING_COACH_V2
        );
      },
      [logGenieEvent, source]
    );
    return (
      <Pressable
        style={styles.geneiPressable}
        onPress={() => {
          Keyboard.dismiss();
          onClose?.();
        }}
      >
        <BlurView
          experimentalBlurMethod="dimezisBlurView"
          intensity={50}
          style={styles.geneiBlurView}
          tint="dark"
        />
        <Animated.View
          style={{
            ...styles.geneiAnimatedView,
            bottom: bottomOffset,
          }}
        >
          <Pressable onPress={() => Keyboard.dismiss()}>
            {hasMessages && !keyboardVisible ? (
              <GenieHeader
                onClose={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.DATING_COACH_V2,
                    eventName: 'Close Button',
                    properties: {
                      chatRoomId: chatRoomId,
                      ...getCommonProperties(),
                    },
                  });
                  onClose?.();
                }}
              />
            ) : (
              <LargeGeneiHeader />
            )}
            <LinearGradient
              colors={['#0A273E', '#071C2C']}
              end={{ x: 0, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={{
                ...styles.linearGradientContainer,
                maxHeight: maxSheetHeight,
                paddingBottom: safeAreaBottom,
              }}
            >
              {hasMessages && !keyboardVisible && !replyMessage ? (
                <MessagesView
                  avatarUrl={avatarUrl}
                  fetchNextPage={fetchNextPage}
                  hasNextPage={hasNextPage}
                  isFakeLoading={isFakeLoading}
                  isFetchingNextPage={isFetchingNextPage}
                  lastMessageDetails={lastMessageDetails}
                  maxListHeight={maxListHeight}
                  messages={messages ?? []}
                  objectPronoun={objectPronoun}
                  replyMessaagesRef={replyMessaagesRef}
                  selectedTabIndex={selectedTabIndex}
                  selfId={selfId}
                  sendMessageLoading={isLoading}
                  onCopyMessage={handleCopyMessage}
                  onEditButtonPress={handleEditButtonPress}
                  onGiveMore={handleGiveMore}
                  onGiveMoreReply={handleGiveMoreReply}
                  onReplyToMessage={onReplyToMessage}
                  onTabChange={setSelectedTabIndex}
                />
              ) : (
                !replyMessage && (
                  <EmptyState
                    avatarUrl={avatarUrl}
                    isLoading={isLoading}
                    keyboardVisible={keyboardVisible}
                    notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                    objectPronoun={objectPronoun}
                    possessivePronoun={possessivePronoun}
                    setViewType={() => (viewType.current = 'grid')}
                    onSendAction={handleSendAction}
                  />
                )
              )}
              <View onLayout={onInputBoxLayout}>
                <ChatInputBox
                  ref={chatInputRef}
                  avatarUrl={avatarUrl}
                  hasMessages={hasMessages}
                  isLoading={isLoading}
                  keyboardVisible={keyboardVisible}
                  notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                  objectPronoun={objectPronoun}
                  possessivePronoun={possessivePronoun}
                  replyMessage={selectedNestedMessage}
                  setViewType={() => (viewType.current = 'chip')}
                  onActionSend={handleSendAction}
                  onSend={handleSend}
                  onSendImage={handleSendImage}
                  onClearReplyMessage={() => {
                    setReplyMessage(null);
                    setSelectedNestedMessage(null);
                  }}
                  onHowToTweakFocus={() =>
                    logGenieEvent(
                      'Edit - How to tweak',
                      {
                        user_input_text: selectedNestedMessage?.text,
                        suggestion_id: selectedNestedMessage?.suggestionId,
                        request_id: replyMessage?.requestId,
                        response_group_id: replyMessage?.responseGroupId,
                        category:
                          replyMessage?.content?.tabs?.[selectedTabIndex]
                            ?.tabName || '',
                        dating_coach_source: source,
                      },
                      EventEnum.DATING_COACH_V2
                    )
                  }
                  onPressImageIcon={() =>
                    logGenieEvent(
                      'Add Image',
                      undefined,
                      EventEnum.DATING_COACH_V2
                    )
                  }
                  onSelectPhotos={() =>
                    logGenieEvent(
                      'Image Selected',
                      undefined,
                      EventEnum.DATING_COACH_V2
                    )
                  }
                />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
        <AskAiLanguageBottomSheet
          ref={askAiLanguageBottomSheetRef}
          isSettingLanguage={isSettingLanguage}
          selectedLanguages={selectedLanguages}
          onLanguageListChage={setSelectedLanguages}
          onLangugageSave={onLangugageSave}
        />
      </Pressable>
    );
  }
);

export default React.memo(GnieV2);
const LargeGeneiHeader = React.memo(() => {
  return (
    <View style={styles.largeHeaderContainer}>
      <View style={styles.largeHeaderContent}>
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={styles.largeHeaderImage}
        />
        <StyledText
          variant="h3-m"
          style={{
            color: colors.typography.typoWhite,
            marginTop: dimensions[4],
            marginBottom: dimensions[2],
          }}
        >
          {"I'm Riya, Your dating coach"}
        </StyledText>
      </View>
    </View>
  );
});
const GenieHeader = React.memo(({ onClose }: { onClose?: () => void }) => {
  return (
    <View style={styles.genieHeaderContainer}>
      <View style={styles.genieHeaderLeft}>
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={styles.genieHeaderImage}
        />
        <StyledText
          style={{ color: colors.background.arcticBlue }}
          variant="h4"
        >
          {"I'm Riya, Your dating coach"}
        </StyledText>
      </View>
      <TouchableOpacity
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPress={onClose}
      >
        <View style={styles.genieHeaderShadow}>
          <CrossCircle
            backgroundColor="#00000052"
            borderColor="#BDD5E5"
            borderWidth={0.8}
            color={colors.background.tidalGreen}
            size={32}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
});

const EmptyState = React.memo(
  ({
    avatarUrl,
    keyboardVisible,
    objectPronoun = 'her',
    possessivePronoun = 'her',
    notRepliedToPreviousMesssage,
    onSendAction,
    isLoading,
    setViewType,
  }: {
    avatarUrl?: string;
    keyboardVisible: boolean;
    notRepliedToPreviousMesssage: boolean;
    objectPronoun?: string;
    possessivePronoun?: string;
    onSendAction?: (type: ActionType) => void;
    isLoading?: boolean;
    setViewType?: () => void;
  }) => {
    const actions = [
      {
        title: 'Conversation starter',
        icon: <MessageIcon />,
        disabled: isLoading ? true : false,
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.CONVERSATION_STARTER_V2);
        },
      },
      {
        title: 'Profile summary',
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.PROFILE_SUMMARY);
        },
        icon: (
          <FastImage
            source={{ uri: avatarUrl || '' }}
            style={{
              width: dimensions[5],
              aspectRatio: 1,
              borderRadius: borderRadii.full,
            }}
          />
        ),
        disabled: isLoading ? true : false,
      },
      {
        title: 'Dating ideas',
        disabled: isLoading ? true : false,
        icon: <DatingIdeasIcon />,
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.DATE_IDEAS);
        },
      },
      {
        title: `How to reply ${objectPronoun}?`,
        disabled: isLoading ? true : !notRepliedToPreviousMesssage,
        icon: <WriteIcon />,
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.REPLY_TO_MESSAGE);
        },
      },
      {
        title: `Explain ${possessivePronoun} message`,
        disabled: isLoading ? true : !notRepliedToPreviousMesssage,
        icon: <ExplainIcon />,
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.EXPLAIN_MESSAGE);
        },
      },
    ];
    return (
      <Animated.View style={styles.emptyStateAnimated}>
        {!keyboardVisible && (
          <View style={styles.emptyStateDivider}>
            <ArrowDivider />
            <StyledText
              style={{ color: colors.typography.typoSecondary }}
              variant="h4"
            >
              Quick actions
            </StyledText>
            <ArrowDivider />
          </View>
        )}
        {!keyboardVisible && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.emptyStateScrollView}
          >
            {actions.map((action, index) => (
              <TouchableOpacity
                key={action.title}
                style={{
                  ...styles.emptyStateButton,
                  borderColor: action.disabled
                    ? colors.divider.dividerWhiteDiv
                    : colors.others.darkSlateBlue,
                  opacity: action.disabled ? 0.2 : 1,
                  marginRight: index === actions.length - 1 ? dimensions[4] : 0,
                }}
                onPress={() => {
                  if (action.disabled) return;
                  action.onPress();
                }}
              >
                {action.icon}
                <StyledText
                  variant="b2-m"
                  style={{
                    color: colors.typography.typoWhite,
                    textAlign: 'center',
                    marginTop: dimensions[2],
                  }}
                >
                  {action.title}
                </StyledText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.emptyStateInfoBox}>
          <StyledText style={styles.emptyStateInfoTitle} variant="b1-m">
            You can ask
          </StyledText>
          <StyledText style={styles.emptyStateInfoSubtitle} variant="b2">
            {'💬 When should I text again?'}
          </StyledText>
        </View>
      </Animated.View>
    );
  }
);

const MessagesView = React.memo(
  ({
    messages,
    lastMessageDetails,
    maxListHeight,
    objectPronoun = 'her',
    selfId,
    onCopyMessage,
    onEditButtonPress,
    onReplyToMessage,
    replyMessaagesRef,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    sendMessageLoading,
    avatarUrl,
    onGiveMore,
    onGiveMoreReply,
    isFakeLoading,
    selectedTabIndex,
    onTabChange,
  }: {
    messages: GenieMessageModel[];
    lastMessageDetails: GenieMessageModel | null;
    maxListHeight: number;
    objectPronoun?: string;
    selfId?: number;
    sendMessageLoading?: boolean;
    avatarUrl?: string;
    isFakeLoading?: boolean;
    selectedTabIndex: number;
    onTabChange: (index: number) => void;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string,
      tabName?: string
    ) => void;
    onEditButtonPress?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string,
      tabName?: string
    ) => void;
    onReplyToMessage?: (
      parentMessage: GenieMessageModel,
      nestedMessage: GenieMessageModel['content']['messages'][number]
    ) => void;
    replyMessaagesRef?: React.MutableRefObject<
      Array<{
        id: string;
        text: string;
        suggestionId?: string;
      }>
    >;
    hasNextPage?: boolean;
    fetchNextPage?: () => void;
    isFetchingNextPage?: boolean;
    onGiveMore?: (
      tabName: string,
      remainingMessages: GenieMessageModel['content']['messages'],
      allTabs: NonNullable<GenieMessageModel['content']['tabs']>
    ) => void;
    onGiveMoreReply?: (
      remainingMessages: GenieMessageModel['content']['messages'],
      messageType: BotType
    ) => void;
  }) => {
    const isWaitingForBot =
      isFakeLoading ||
      (!!lastMessageDetails &&
        lastMessageDetails.sender !== 0 &&
        lastMessageDetails.sender === selfId);

    const shimmerOpacity = useSharedValue(0);
    const shimmerHeight = useSharedValue(0);
    const shimmerAnimStyle = useAnimatedStyle(() => ({
      height: shimmerHeight.value,
      opacity: shimmerOpacity.value,
      overflow: 'hidden',
    }));
    const [
      isConversationStarterTabLoading,
      setIsConversationStarterTabLoading,
    ] = useState(false);
    const prevSelectedTabIndexRef = useRef(selectedTabIndex);

    useEffect(() => {
      shimmerOpacity.value = withTiming(isWaitingForBot ? 1 : 0, {
        duration: 250,
      });
      shimmerHeight.value = withTiming(isWaitingForBot ? 150 : 0, {
        duration: 250,
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isWaitingForBot]);
    const latestConversationStarterBotMessageId = useMemo(
      () =>
        messages.find(
          (msg) =>
            msg.sender === 0 &&
            msg.messageType === ActionType.CONVERSATION_STARTER_V2
        )?.messageId,
      [messages]
    );

    useEffect(() => {
      if (prevSelectedTabIndexRef.current === selectedTabIndex) return;
      prevSelectedTabIndexRef.current = selectedTabIndex;
      setIsConversationStarterTabLoading(true);
      const timeout = setTimeout(() => {
        setIsConversationStarterTabLoading(false);
      }, 5000);
      return () => clearTimeout(timeout);
    }, [selectedTabIndex]);
    const renderItem = useCallback(
      ({ item }: { item: GenieMessageModel }) => {
        const isConversationStarterFirstMessage =
          item.messageType === ActionType.CONVERSATION_STARTER_V2 &&
          !item.messageId.startsWith('fake');
        const isLatestConversationStarterMessage =
          item.messageId === latestConversationStarterBotMessageId;
        return (
          <Pressable key={item.messageId}>
            <MessageBubble
              avatarUrl={avatarUrl}
              isConversationStarterTabLoading={isConversationStarterTabLoading}
              isFirstMessage={isConversationStarterFirstMessage}
              isLatestMessage={isLatestConversationStarterMessage}
              message={item}
              objectPronoun={objectPronoun}
              replyMessaagesRef={replyMessaagesRef}
              selectedTabIndex={selectedTabIndex}
              shouldShowConversationStarterTabLoader={
                isConversationStarterFirstMessage
              }
              onCopyMessage={onCopyMessage}
              onEditButtonPress={onEditButtonPress}
              onGiveMore={onGiveMore}
              onGiveMoreReply={onGiveMoreReply}
              onReplyToMessage={onReplyToMessage}
              onTabChange={onTabChange}
            />
          </Pressable>
        );
      },
      [
        avatarUrl,
        objectPronoun,
        onCopyMessage,
        onEditButtonPress,
        onGiveMore,
        onGiveMoreReply,
        onReplyToMessage,
        replyMessaagesRef,
        selectedTabIndex,
        latestConversationStarterBotMessageId,
        isConversationStarterTabLoading,
        onTabChange,
      ]
    );

    const keyExtractor = useCallback(
      (item: GenieMessageModel) => item.messageId,
      []
    );

    const handleEndReached = useCallback(() => {
      if (hasNextPage && fetchNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    }, [hasNextPage, fetchNextPage, isFetchingNextPage]);
    const flatListRef = useRef<FlatList>(null);
    useEffect(() => {
      if (sendMessageLoading) {
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 500);
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 2000);
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 5000);
      }
    }, [sendMessageLoading]);
    return (
      <FlatList
        ref={flatListRef}
        inverted
        contentContainerStyle={styles.messagesContentContainer}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.loadingIndicatorContainer}>
              <ActivityIndicator
                color={colors.typography.typoWhite}
                size="small"
              />
            </View>
          ) : null
        }
        ListHeaderComponent={
          <Reanimated.View style={shimmerAnimStyle}>
            <RiyaThinkingShimmer />
          </Reanimated.View>
        }
        maintainVisibleContentPosition={{
          minIndexForVisible: 0,
          autoscrollToTopThreshold: 100,
        }}
        style={{
          maxHeight: maxListHeight,
          ...styles.messagesListContainer,
        }}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
      />
    );
  }
);

const SHIMMER_COLORS = [SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK];

const RiyaThinkingShimmer = React.memo(() => {
  return (
    <View style={styles.shimmerPlaceholderContainer}>
      <ShimmerPlaceholder
        shimmerColors={SHIMMER_COLORS}
        style={styles.shimmerPlaceholder}
      />
      <ShimmerPlaceholder
        shimmerColors={SHIMMER_COLORS}
        style={styles.shimmerPlaceholderMin}
      />
      <ShimmerPlaceholder
        shimmerColors={SHIMMER_COLORS}
        style={styles.shimmerPlaceholderMin}
      />
      <ShimmerPlaceholder
        shimmerColors={SHIMMER_COLORS}
        style={styles.shimmerPlaceholderMin}
      />
      <View style={styles.shimmerFooter}>
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={styles.shimmerFooterImage}
        />
        <StyledGradientText
          colors={['#7DAECE', '#4080AA']}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          variant="c1-m"
        >
          Riya is thinking
        </StyledGradientText>
      </View>
    </View>
  );
});

const MessageBubble = React.memo(
  ({
    message,
    isFirstMessage = false,
    isLatestMessage = false,
    isConversationStarterTabLoading = false,
    shouldShowConversationStarterTabLoader = false,
    objectPronoun = 'her',
    onCopyMessage,
    onEditButtonPress,
    onGiveMore,
    onGiveMoreReply,
    onReplyToMessage,
    replyMessaagesRef,
    avatarUrl,
    selectedTabIndex,
    onTabChange,
  }: {
    message: GenieMessageModel;
    isFirstMessage?: boolean;
    isLatestMessage?: boolean;
    isConversationStarterTabLoading?: boolean;
    shouldShowConversationStarterTabLoader?: boolean;
    objectPronoun?: string;
    avatarUrl?: string;
    selectedTabIndex: number;
    onTabChange: (index: number) => void;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string,
      tabName?: string
    ) => void;
    onGiveMore?: (
      tabName: string,
      remainingMessages: GenieMessageModel['content']['messages'],
      allTabs: NonNullable<GenieMessageModel['content']['tabs']>
    ) => void;
    onGiveMoreReply?: (
      remainingMessages: GenieMessageModel['content']['messages'],
      messageType: BotType
    ) => void;
    onEditButtonPress?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string,
      tabName?: string
    ) => void;
    onReplyToMessage?: (
      parentMessage: GenieMessageModel,
      nestedMessage: GenieMessageModel['content']['messages'][number]
    ) => void;
    replyMessaagesRef?: React.MutableRefObject<
      Array<{
        id: string;
        text: string;
        suggestionId?: string;
      }>
    >;
  }) => {
    const translateY = useSharedValue(40);
    const bubbleAnimStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
    }));
    const [visibleMessageCount, setVisibleMessageCount] = useState(4);
    const visibleReplyCount = 4;
    const [hasLoadedMore, setHasLoadedMore] = useState(false);
    const [hasReplyLoadedMore, setHasReplyLoadedMore] = useState(false);

    useEffect(() => {
      translateY.value = withSpring(0, { damping: 22, stiffness: 280 });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      // Reset visible message count and hasLoadedMore when tab changes
      setVisibleMessageCount(4);
      setHasLoadedMore(false);
    }, [selectedTabIndex]);

    if (message.type === 'dateStamp') {
      return null;
    }
    const isUser = message.sender !== 0;
    const text = isUser
      ? message.content.messages?.[0]?.text ?? ''
      : message.content.messages?.map((m) => m.text).join('\n') ?? '';

    const renderReplyContent = () => {
      const content = message.content.messages;
      if (!content?.length) return null;

      const visibleContent = content.slice(0, visibleReplyCount);
      return (
        <View style={styles.replyContentContainer}>
          {visibleContent.map((c, index) => (
            <React.Fragment key={`${index}-${c.text}`}>
              {isUser ? (
                <View style={styles.replyUserBubble}>
                  <View style={{ flex: 1 }} />
                  <View
                    style={{
                      ...userBubbleStyle,
                      backgroundColor: colors.someWhatBlack,
                    }}
                  >
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.typography.typoWhite,
                        flexShrink: 1,
                      }}
                    >
                      {c.text}
                    </StyledText>
                  </View>
                </View>
              ) : (
                <View style={styles.replyTextContainer}>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      flex: 1,
                      flexShrink: 1,
                    }}
                  >
                    {c.text}
                  </StyledText>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      hitSlop={8}
                      onPress={() => {
                        onReplyToMessage?.(message, c);
                        onEditButtonPress?.(
                          c.text,
                          c.suggestionId,
                          message.requestId,
                          message.responseGroupId,
                          message.groupClass
                        );
                      }}
                    >
                      <FastImage
                        source={require('@images/behaviour-score/edit.webp')}
                        tintColor={colors.background.tidalGreen}
                        style={{
                          width: 16,
                          height: 16,
                          marginRight: dimensions[4],
                        }}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      hitSlop={8}
                      onPress={() =>
                        onCopyMessage?.(
                          c.text,
                          c.suggestionId,
                          message.requestId,
                          message.responseGroupId,
                          message.groupClass
                        )
                      }
                    >
                      <CopyIcon
                        color={colors.background.tidalGreen}
                        size={dimensions[4]}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              {!isUser && index < visibleContent.length - 1 && (
                <View style={styles.replyMessageDivider} />
              )}
            </React.Fragment>
          ))}
          {!hasReplyLoadedMore && visibleReplyCount < content.length ? (
            <TouchableOpacity
              style={styles.giveMoreButton}
              onPress={() => {
                const remaining = content.slice(visibleReplyCount);
                onGiveMoreReply?.(remaining, message.messageType);
                setHasReplyLoadedMore(true);
              }}
            >
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="b2-m"
              >
                Give more
              </StyledText>
            </TouchableOpacity>
          ) : null}
        </View>
      );
    };

    const renderExplainContent = () => {
      const content = message.content.messages;
      if (!content?.length) return null;

      return (
        <View style={styles.explainContentContainer}>
          {content.map((c, index) => (
            <View key={`${index}-${c.text}`}>
              {isUser ? (
                <View style={styles.replyUserBubble}>
                  <View style={{ flex: 1 }} />
                  <View
                    style={{
                      ...userBubbleStyle,
                      backgroundColor: colors.someWhatBlack,
                    }}
                  >
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.typography.typoWhite,
                        flexShrink: 1,
                      }}
                    >
                      {c.text}
                    </StyledText>
                  </View>
                </View>
              ) : (
                <View style={{ marginTop: dimensions[3] }}>
                  <StyledText
                    variant="b2-b"
                    style={{
                      color: colors.background.arcticBlue,
                      marginBottom: dimensions[1],
                    }}
                  >
                    {c.subHeader}
                  </StyledText>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.typography.typoSecondary,
                    }}
                  >
                    {c.text}
                  </StyledText>
                </View>
              )}
            </View>
          ))}
        </View>
      );
    };
    const renderConversationStarterContent = () => {
      if (isUser) {
        return (
          <View style={{ flexDirection: 'row', marginTop: dimensions[6] }}>
            <View style={{ flex: 1 }} />
            <View
              style={{
                ...userBubbleStyle,
                backgroundColor: colors.someWhatBlack,
              }}
            >
              <StyledText
                variant="b2"
                style={{
                  color: colors.typography.typoWhite,
                  flexShrink: 1,
                }}
              >
                {message.content.messages?.[0]?.text ?? ''}
              </StyledText>
            </View>
          </View>
        );
      }
      const tabs = message.content?.tabs ?? [];
      const selectedMessages = tabs[selectedTabIndex]?.messages ?? [];
      const selectedTabName = tabs[selectedTabIndex]?.tabName ?? '';
      if (
        isConversationStarterTabLoading &&
        !shouldShowConversationStarterTabLoader
      ) {
        return null;
      }
      const handleGiveMorePress = () => {
        console.log(
          '>>visibleMessageCountt',
          selectedMessages.slice(visibleMessageCount)
        );
        const tabName = tabs[selectedTabIndex]?.tabName ?? '';
        const remaining = selectedMessages.slice(visibleMessageCount);
        const allTabs = tabs.map((tab) => {
          return {
            tabName: tab.tabName,
            messages: tab.messages.slice(visibleMessageCount),
          };
        });
        onGiveMore?.(tabName, remaining, allTabs);
        setHasLoadedMore(true);
      };
      return (
        <View style={styles.conversationStarterContainer}>
          {!!isFirstMessage && (
            <View style={styles.tabsContainer}>
              {tabs.map((tab, index) => (
                <TouchableOpacity
                  key={tab.tabName}
                  style={{
                    ...styles.tabButton,
                    borderColor:
                      index === selectedTabIndex
                        ? colors.greenShades.gShadesGreen_8
                        : colors.primary.blueShadesBlue_3,
                  }}
                  onPress={() => {
                    if (index === selectedTabIndex) return;
                    onTabChange(index);
                    setVisibleMessageCount(4);
                  }}
                >
                  <StyledText
                    variant="b2"
                    style={{
                      color:
                        index === selectedTabIndex
                          ? colors.greenShades.gShadesGreen_8
                          : colors.typography.blueDisabled,
                    }}
                  >
                    {tab.tabName}
                  </StyledText>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Reanimated.View
            key={selectedTabIndex}
            entering={FadeIn}
            exiting={FadeOut}
            layout={LinearTransition}
            style={styles.messagesList}
          >
            {isConversationStarterTabLoading &&
            shouldShowConversationStarterTabLoader ? (
              <RiyaThinkingShimmer />
            ) : null}
            {!isConversationStarterTabLoading &&
              selectedMessages.slice(0, visibleMessageCount).map((m, index) => {
                const msgKey = m.suggestionId ?? m.text;
                return (
                  <Reanimated.View
                    key={msgKey}
                    entering={FadeIn}
                    exiting={FadeOut}
                    layout={LinearTransition}
                  >
                    <View style={styles.messageItem}>
                      <StyledText
                        variant="b2"
                        style={{
                          color: colors.background.arcticBlue,
                          flex: 1,
                          flexShrink: 1,
                        }}
                      >
                        {m.text}
                      </StyledText>
                      <View
                        style={{
                          alignItems: 'center',
                          flexDirection: 'row',
                          gap: dimensions[4],
                        }}
                      >
                        <TouchableOpacity
                          hitSlop={8}
                          onPress={() => {
                            onReplyToMessage?.(message, m);
                            onEditButtonPress?.(
                              m.text,
                              m.suggestionId,
                              message.requestId,
                              message.responseGroupId,
                              message.groupClass,
                              selectedTabName
                            );
                          }}
                        >
                          <FastImage
                            source={require('@images/behaviour-score/edit.webp')}
                            tintColor={colors.background.tidalGreen}
                            style={{
                              height: 16,
                              width: 16,
                            }}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          hitSlop={8}
                          onPress={() =>
                            onCopyMessage?.(
                              m.text,
                              m.suggestionId,
                              message.requestId,
                              message.responseGroupId,
                              message.groupClass,
                              selectedTabName
                            )
                          }
                        >
                          <CopyIcon
                            color={colors.background.tidalGreen}
                            size={dimensions[4]}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                    {index <
                      selectedMessages.slice(0, visibleMessageCount).length -
                        1 && <View style={styles.messageDivider} />}
                  </Reanimated.View>
                );
              })}
            {!isConversationStarterTabLoading &&
            !hasLoadedMore &&
            visibleMessageCount < selectedMessages.length &&
            isLatestMessage ? (
              <TouchableOpacity
                style={styles.giveMoreButton}
                onPress={handleGiveMorePress}
              >
                <StyledText
                  style={{ color: colors.background.tidalGreen }}
                  variant="b2-m"
                >
                  Give more
                </StyledText>
              </TouchableOpacity>
            ) : null}
          </Reanimated.View>
        </View>
      );
    };
    const renderProfileSummaryContent = () => {
      if (!message.content) {
        return null;
      }
      if (isUser) {
        return (
          <View style={{ flexDirection: 'row', marginTop: dimensions[4] }}>
            <View style={{ flex: 1 }} />
            <View
              style={{
                ...userBubbleStyle,
                flexDirection: 'row',
                gap: dimensions[2],
                backgroundColor: colors.someWhatBlack,
              }}
            >
              <FastImage
                source={{ uri: avatarUrl }}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                }}
              />
              <StyledText
                variant="b2"
                style={{
                  color: colors.typography.typoWhite,
                  flexShrink: 1,
                }}
              >
                {message.content.messages?.[0]?.text ?? ''}
              </StyledText>
            </View>
          </View>
        );
      }
      const { about, into, impress, commonGround, heading } = message.content;
      return (
        <View style={styles.profileSummaryContainer}>
          {!!heading && (
            <View style={styles.profileHeading}>
              {!!(heading.firstName || heading.age) && (
                <StyledText
                  style={{ color: colors.typography.blueDisabled }}
                  variant="b-ultra"
                >
                  {[heading.firstName, heading.age].filter(Boolean).join(', ')}
                </StyledText>
              )}
              {!!heading.isVerified && (
                <FastImage
                  source={require('@images/profile-verification-screen/verified-icon.webp')}
                  style={{ height: dimensions[4], width: dimensions[4] }}
                />
              )}
            </View>
          )}
          {!!about?.length && (
            <View style={styles.sectionGap}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                👤 About {objectPronoun}:
              </StyledText>
              <View>
                {about.map((item) => (
                  <View key={item} style={styles.bulletPointContainer}>
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.background.arcticBlue,
                        marginBottom: dimensions[1],
                      }}
                    >
                      •
                    </StyledText>
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.background.arcticBlue,
                      }}
                    >
                      {item}
                    </StyledText>
                  </View>
                ))}
              </View>
            </View>
          )}
          {!!about?.length &&
            (!!into?.length || !!impress?.length || !!commonGround?.length) && (
              <View style={styles.profileSectionDivider} />
            )}
          {!!into?.length && (
            <View style={styles.sectionGap}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                {`🍿 ${
                  objectPronoun === 'him'
                    ? "He's"
                    : objectPronoun === 'her'
                    ? "She's"
                    : "They're"
                } into:`}
              </StyledText>
              <View style={styles.tagsContainer}>
                {into.map((item) => (
                  <View key={item} style={styles.tagBubble}>
                    <StyledText
                      style={{ color: colors.typography.typoSecondary }}
                      variant="b2-m"
                    >
                      {item}
                    </StyledText>
                  </View>
                ))}
              </View>
            </View>
          )}
          {!!into?.length && (!!impress?.length || !!commonGround?.length) && (
            <View style={styles.profileSectionDivider} />
          )}
          {!!impress?.length && (
            <View style={styles.sectionGap}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                {`⚡ Impress ${objectPronoun}:`}
              </StyledText>
              <View>
                {impress.map((item) => (
                  <View key={item} style={styles.bulletPointContainer}>
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.background.arcticBlue,
                        marginBottom: dimensions[1],
                      }}
                    >
                      •
                    </StyledText>
                    <StyledText
                      variant="b2"
                      style={{
                        color: colors.background.arcticBlue,
                        marginBottom: dimensions[1],
                      }}
                    >
                      {item}
                    </StyledText>
                  </View>
                ))}
              </View>
            </View>
          )}
          {!!impress?.length && !!commonGround?.length && (
            <View style={styles.profileSectionDivider} />
          )}
          {!!commonGround?.length && (
            <View style={styles.sectionGap}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                🤝 Common ground:
              </StyledText>
              {commonGround.map((item) => (
                <View key={item} style={styles.bulletPointContainer}>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      marginBottom: dimensions[1],
                    }}
                  >
                    •
                  </StyledText>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.typography.typoWhite,
                      marginBottom: dimensions[1],
                    }}
                  >
                    {item}
                  </StyledText>
                </View>
              ))}
            </View>
          )}
        </View>
      );
    };

    const renderDatingIdeasContent = () => {
      if (isUser) {
        return (
          <View style={{ flexDirection: 'row', marginTop: dimensions[4] }}>
            <View style={{ flex: 1 }} />
            <View
              style={{
                ...userBubbleStyle,
                backgroundColor: colors.someWhatBlack,
              }}
            >
              <StyledText
                style={{ color: colors.typography.typoWhite, flexShrink: 1 }}
                variant="b2"
              >
                {message.content.messages?.[0]?.text ?? ''}
              </StyledText>
            </View>
          </View>
        );
      }
      const content = message.content;
      return (
        <View style={styles.datingIdeasContainer}>
          {!!message.content.header && (
            <StyledText
              variant="b2-b"
              style={{
                color: colors.typography.typoWhite,
                marginBottom: dimensions[3],
              }}
            >
              {message.content.header}
            </StyledText>
          )}

          {!!content.casual?.length && (
            <View>
              <StyledText
                variant="b2-b"
                style={{
                  color: colors.typography.typoWhite,
                  marginBottom: dimensions[3],
                }}
              >
                Casual
              </StyledText>
              {content.casual.map((item) => (
                <View
                  key={item}
                  style={{
                    marginBottom: dimensions[1],
                    flexDirection: 'row',
                    gap: dimensions[1],
                  }}
                >
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      marginBottom: dimensions[1],
                    }}
                  >
                    •
                  </StyledText>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      flexShrink: 1,
                    }}
                  >
                    {item}
                  </StyledText>
                </View>
              ))}
            </View>
          )}
          {!!content.casual?.length &&
            (!!content.adventure?.length || !!content.vibe?.length) && (
              <View style={styles.datingIdeasDivider} />
            )}
          {!!content.adventure?.length && (
            <View>
              <StyledText
                variant="b2-b"
                style={{
                  color: colors.typography.typoWhite,
                  marginBottom: dimensions[3],
                }}
              >
                Adventure
              </StyledText>
              {content.adventure.map((item) => (
                <View
                  key={item}
                  style={{
                    marginBottom: dimensions[1],
                    flexDirection: 'row',
                    gap: dimensions[1],
                  }}
                >
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      marginBottom: dimensions[1],
                    }}
                  >
                    •
                  </StyledText>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      flexShrink: 1,
                    }}
                  >
                    {item}
                  </StyledText>
                </View>
              ))}
            </View>
          )}
          {!!content.vibe?.length && !!content.adventure?.length && (
            <View style={styles.datingIdeasDivider} />
          )}
          {!!content.vibe?.length && (
            <View>
              <StyledText
                variant="b2-b"
                style={{
                  color: colors.typography.typoWhite,
                  marginBottom: dimensions[3],
                }}
              >
                Vibe
              </StyledText>
              {content.vibe.map((item) => (
                <View
                  key={item}
                  style={{
                    marginBottom: dimensions[1],
                    flexDirection: 'row',
                    gap: dimensions[1],
                  }}
                >
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      marginBottom: dimensions[1],
                    }}
                  >
                    •
                  </StyledText>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.background.arcticBlue,
                      flexShrink: 1,
                    }}
                  >
                    {item}
                  </StyledText>
                </View>
              ))}
            </View>
          )}
        </View>
      );
    };

    const renderDefaultContent = () => {
      return (
        <View
          style={{
            ...styles.defaultBubbleContainer,
            backgroundColor: isUser
              ? colors.primary.blueShadesBlue_3
              : BOT_BUBBLE_BG,
            borderColor: isUser
              ? colors.primary.blueShadesBlue_3
              : colors.divider.dividerWhiteDiv,
          }}
        >
          <StyledText
            style={{ color: colors.typography.typoWhite }}
            variant="b2"
          >
            {text}
          </StyledText>
        </View>
      );
    };

    const renderImageContent = () => {
      const media = message.content.media;
      if (!media?.length) return renderDefaultContent();
      const { imageUrl, imageCaption } = media[0];
      return (
        <View style={styles.imageBubbleContainer}>
          {imageUrl.startsWith('http') ? (
            <FastImage
              source={{ uri: imageUrl }}
              style={{
                ...styles.imageWithCaption,
                borderBottomLeftRadius: imageCaption ? 0 : borderRadii.md,
                borderBottomRightRadius: imageCaption ? 0 : borderRadii.md,
              }}
            />
          ) : (
            <Image
              source={{ uri: imageUrl }}
              style={{
                width: '100%',
                aspectRatio: 1,
                borderTopLeftRadius: borderRadii.md,
                borderTopRightRadius: borderRadii.md,
                borderBottomLeftRadius: imageCaption ? 0 : borderRadii.md,
                borderBottomRightRadius: imageCaption ? 0 : borderRadii.md,
              }}
            />
          )}
          {!!imageCaption && (
            <View style={styles.imageCaptionContainer}>
              <StyledText
                style={{ color: colors.typography.typoWhite, flexShrink: 1 }}
                variant="b2-m"
              >
                {imageCaption}
              </StyledText>
            </View>
          )}
        </View>
      );
    };
    const renderFreeTextContent = () => {
      if (isUser) {
        const parentMessageId = message.parentMessageId;
        const suggestionId = message.content.messages?.[0]?.suggestionId;
        const parentMessageText =
          replyMessaagesRef?.current.find(
            (m) => m.id === parentMessageId && suggestionId === m.suggestionId
          )?.text ?? '';
        return (
          <View style={{ flexDirection: 'row', marginTop: dimensions[4] }}>
            <View style={{ flex: 1 }} />
            <View
              style={{
                ...userBubbleStyle,
                backgroundColor: colors.someWhatBlack,
              }}
            >
              {!!parentMessageText && (
                <View
                  style={{
                    backgroundColor: colors.common.black,
                    borderRadius: borderRadii.md,
                    width: '100%',
                    padding: dimensions[2],
                  }}
                >
                  <StyledText
                    numberOfLines={1}
                    variant="b2"
                    style={{
                      color: colors.typography.typoWhite,
                      flexShrink: 1,
                    }}
                  >
                    {parentMessageText}
                  </StyledText>
                </View>
              )}
              <StyledText
                variant="b2"
                style={{
                  color: colors.typography.typoWhite,
                  flexShrink: 1,
                  marginTop: dimensions[2],
                }}
              >
                {message.content.messages?.[0]?.text ?? ''}
              </StyledText>
            </View>
          </View>
        );
      }
      return null;
    };
    const renderFreeTextReplyContent = () => {
      if (isUser) {
        return (
          <View style={{ flexDirection: 'row', marginTop: dimensions[4] }}>
            <View style={{ flex: 1 }} />
            <View
              style={{
                ...userBubbleStyle,
                backgroundColor: colors.someWhatBlack,
              }}
            >
              <StyledText
                variant="b2"
                style={{
                  color: colors.typography.typoWhite,
                  flexShrink: 1,
                }}
              >
                {message.content.messages?.[0]?.text ?? ''}
              </StyledText>
            </View>
          </View>
        );
      }
      return (
        <View style={{ marginTop: dimensions[4] }}>
          {!!message.content.header && (
            <StyledText
              variant="b2-b"
              style={{
                color: colors.typography.typoWhite,
                marginBottom: dimensions[3],
              }}
            >
              {message.content.header}
            </StyledText>
          )}
          {!!message.content.messages?.length &&
            message.content.messages.map((m, index) => (
              <View
                key={index}
                style={{ marginTop: dimensions[2], gap: dimensions[2] }}
              >
                <View style={styles.replyTextContainer}>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.typography.typoWhite,
                      flexShrink: 1,
                      flex: 1,
                    }}
                  >
                    {m.text}
                  </StyledText>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      onPress={() => {
                        onReplyToMessage?.(message, m);
                        onEditButtonPress?.(
                          m.text,
                          m.suggestionId,
                          message.requestId,
                          message.responseGroupId,
                          message.groupClass
                        );
                      }}
                    >
                      <FastImage
                        source={require('@images/behaviour-score/edit.webp')}
                        tintColor={colors.background.tidalGreen}
                        style={{
                          width: 16,
                          height: 16,
                          marginRight: dimensions[4],
                        }}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        onCopyMessage?.(
                          m.text,
                          m.suggestionId,
                          message.requestId,
                          message.responseGroupId,
                          message.groupClass
                        )
                      }
                    >
                      <CopyIcon
                        color={colors.background.tidalGreen}
                        size={dimensions[4]}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
                {index < message.content.messages!.length - 1 && (
                  <View style={styles.replyMessageDivider} />
                )}
              </View>
            ))}
        </View>
      );
    };

    const content = (() => {
      switch (message.messageType) {
        case ActionType.REPLY_TO_MESSAGE:
          return renderReplyContent();
        case ActionType.EXPLAIN_MESSAGE:
          return renderExplainContent();
        case ActionType.IMAGE_MESSAGE:
          return renderImageContent();
        case ActionType.CONVERSATION_STARTER_V2:
          return renderConversationStarterContent();
        case ActionType.PROFILE_SUMMARY:
          return renderProfileSummaryContent();
        case ActionType.FREE_TEXT:
          return renderFreeTextContent();
        case ActionType.FREE_TEXT_REPLY:
          return renderFreeTextReplyContent();
        case ActionType.DATE_IDEAS:
          return renderDatingIdeasContent();
        case ActionType.TEXT_MESSAGE:
          return (
            <View style={{ marginTop: dimensions[4] }}>
              {message.content.messages.map((m) => (
                <StyledText
                  key={m.text}
                  style={{ color: colors.typography.typoWhite, flexShrink: 1 }}
                  variant="b2-m"
                >
                  {m.text}
                </StyledText>
              ))}
            </View>
          );
        default:
          return renderDefaultContent();
      }
    })();

    return <Reanimated.View style={bubbleAnimStyle}>{content}</Reanimated.View>;
  }
);
const ChatInputBox = React.memo(
  React.forwardRef<
    { focus: () => void },
    {
      onSend: (text: string, botType: BotType) => void;
      isLoading?: boolean;
      avatarUrl?: string;
      notRepliedToPreviousMesssage?: boolean;
      objectPronoun?: string;
      possessivePronoun?: string;
      onActionSend?: (type: ActionType) => void;
      onClearReplyMessage?: () => void;
      onHowToTweakFocus?: () => void;
      onSendImage?: (localImagePath: string) => void;
      onPressImageIcon?: () => void;
      replyMessage?: GenieMessageModel['content']['messages'][number] | null;
      hasMessages?: boolean;
      setViewType?: () => void;
      keyboardVisible?: boolean;
      onSelectPhotos?: () => void;
    }
  >(
    (
      {
        onSend,
        isLoading,
        avatarUrl,
        notRepliedToPreviousMesssage,
        objectPronoun = 'her',
        possessivePronoun = 'her',
        onActionSend,
        onClearReplyMessage,
        onHowToTweakFocus,
        onSendImage,
        onPressImageIcon,
        replyMessage,
        hasMessages,
        setViewType,
        keyboardVisible,
        onSelectPhotos,
      },
      ref
    ) => {
      const textInputRef = useRef<TextInput>(null);
      useImperativeHandle(ref, () => ({
        focus: () => textInputRef.current?.focus(),
      }));
      const [chatMessage, setChatMessage] = useState('');

      useEffect(() => {
        if (isLoading) {
          setChatMessage('');
        }
      }, [isLoading]);

      const handleSend = () => {
        if (!chatMessage.trim() || isLoading) return;
        onSend(chatMessage.trim(), ActionType.FREE_TEXT);
        setChatMessage('');
        onClearReplyMessage?.();
        Keyboard.dismiss();
      };

      const actions = [
        {
          title: 'Conversation starter',
          icon: <MessageIcon />,
          disabled: isLoading ? true : false,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.CONVERSATION_STARTER_V2);
          },
        },
        {
          title: 'Profile summary',
          icon: (
            <FastImage
              source={{ uri: avatarUrl || '' }}
              style={{
                width: dimensions[5],
                aspectRatio: 1,
                borderRadius: borderRadii.full,
              }}
            />
          ),
          disabled: isLoading ? true : false,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.PROFILE_SUMMARY);
          },
        },
        {
          title: 'Dating ideas',
          disabled: isLoading ? true : false,
          icon: <DatingIdeasIcon />,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.DATE_IDEAS);
          },
        },
        {
          title: `How to reply ${objectPronoun}?`,
          disabled: isLoading ? true : !notRepliedToPreviousMesssage,
          icon: <WriteIcon />,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.REPLY_TO_MESSAGE);
          },
        },
        {
          title: `Explain ${possessivePronoun} message`,
          disabled: isLoading ? true : !notRepliedToPreviousMesssage,
          icon: <ExplainIcon />,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.EXPLAIN_MESSAGE);
          },
        },
      ];
      const replyText = replyMessage?.text;
      return (
        <View style={styles.inputBoxContainer}>
          {!replyMessage && !!hasMessages && !keyboardVisible ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Pressable style={styles.actionsPressable}>
                {actions.map((action) => (
                  <TouchableOpacity
                    key={action.title}
                    disabled={action.disabled}
                    style={{
                      ...styles.actionButton,
                      opacity: action.disabled ? 0.5 : 1,
                    }}
                    onPress={action.onPress}
                  >
                    {action.icon}
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.typoSecondary,
                        marginLeft: dimensions[2],
                      }}
                    >
                      {action.title}
                    </StyledText>
                  </TouchableOpacity>
                ))}
              </Pressable>
            </ScrollView>
          ) : null}

          <View
            style={{
              ...styles.inputFieldContainer,
              borderRadius: replyMessage ? 20 : 40,
            }}
          >
            {!!replyMessage && (
              <Reanimated.View
                entering={FadeIn}
                exiting={FadeOut}
                layout={LinearTransition}
                style={styles.replyBoxContainer}
              >
                <StyledText
                  style={{ color: colors.typography.onyx, flexShrink: 1 }}
                  variant="b2-m"
                >
                  {replyText}
                </StyledText>
                <TouchableOpacity hitSlop={16} onPress={onClearReplyMessage}>
                  <CrossIcon
                    color={colors.primary.yaleBlue}
                    size={dimensions[4]}
                  />
                </TouchableOpacity>
              </Reanimated.View>
            )}
            {!!replyMessage && <View style={styles.replyDivider} />}
            <View style={styles.textInputContainer}>
              <TextInput
                ref={textInputRef}
                multiline
                placeholder={!replyMessage ? 'Ask riya...' : 'How to tweak'}
                placeholderTextColor={colors.typography.tDisabled}
                value={chatMessage}
                style={{
                  flex: 1,
                  color: colors.typography.vampireBlack,
                  ...textVariants['b1-m'],
                }}
                onChangeText={setChatMessage}
                onFocus={() => {
                  if (replyMessage) {
                    onHowToTweakFocus?.();
                  }
                }}
              />
              {chatMessage.trim().length === 0 && !replyMessage ? (
                <ImageSendButton
                  multiplePhotosEnabled={false}
                  viewOnceEnabled={false}
                  onPress={onPressImageIcon}
                  onSelectPhotos={onSelectPhotos}
                  onSend={(localImagePath) => {
                    const path = Array.isArray(localImagePath)
                      ? localImagePath[0]
                      : localImagePath;
                    if (path) onSendImage?.(path);
                  }}
                />
              ) : (
                <TouchableOpacity
                  style={{ opacity: !chatMessage ? 0.5 : 1 }}
                  onPress={handleSend}
                >
                  <FastImage
                    source={require('@images/chat-screen/sendbutton.webp')}
                    style={styles.sendButtonContainer}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      );
    }
  )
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
