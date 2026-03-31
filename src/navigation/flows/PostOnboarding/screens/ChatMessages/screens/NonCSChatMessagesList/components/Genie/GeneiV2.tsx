import {
  ArrowDivider,
  CopyIcon,
  CrossIcon,
  ExplainIcon,
  StyledGradientText,
  StyledText,
} from '@components';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import {
  MessageIcon,
  WriteIcon,
  DatingIdeasIcon,
} from '@components/oasis/Icon/OtherIcons';
import { ActionType } from './types';
import { useGenieEventParams } from '@hooks/genie';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions, textVariants } from '@foundation';
import { useOtherUserDetailsQuery } from '@hooks';
import {
  useCreateGenieChatRoomMutation,
  useSendGenieMessageMutation,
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
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';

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
    const maxSheetHeight = windowHeight * 0.75;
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
        groupClass?: string
      ) => {
        logGenieEvent(
          'Copy Button',
          {
            suggestionId,
            requestId,
            responseGroupId,
            groupClass,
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
      useSendGenieMessageMutation();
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

    const [lastSelfMessage, setLastSelfMessage] =
      useState<FirebaseChatMessage | null>(null);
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
        // return; // todo amir remove this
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

      const unsubSelf = chatsRef
        .where('sender', '==', selfId)
        .orderBy('created_at', 'desc')
        .limit(1)
        .onSnapshot((snap) => {
          if (!snap.empty) {
            setLastSelfMessage(snap.docs[0].data() as FirebaseChatMessage);
          }
        });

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
        unsubSelf();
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
      if (!lastSelfMessage) return true;
      return lastOtherMessage.created_at > lastSelfMessage.created_at;
    }, [lastOtherMessage, lastSelfMessage]);
    const replyMessaagesRef = useRef<
      Array<{
        id: string;
        text: string;
        suggestionId?: string;
      }>
    >([]);
    const handleSend = (text: string, botType: BotType) => {
      if (!createdChatRoomId) return;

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
        },
        EventEnum.DATING_COACH_V2
      );
    };

    const lastMessageRef = useRef(lastMessage);
    lastMessageRef.current = lastMessage;

    const handleSendAction = useCallback(
      (type: ActionType, parentMessageId?: string) => {
        if (isLoading) {
          return;
        }
        if (!createdChatRoomId || !type) return;
        const _parentMessageId =
          parentMessageId || lastOtherMessage?.message_id || '';
        let text = '';
        if (type === ActionType.REPLY_TO_MESSAGE) {
          interactionFlow.current = 'reply_to_message';
          text = `Can you suggest a few ideas on how to reply to ${otherUserData?.firstName} recent text`;
        } else if (type === ActionType.CONVERSATION_STARTER_V2) {
          interactionFlow.current = 'start_a_conversation';
          text =
            'Hey, can you suggest conversation starter ideas for ' +
            otherUserData?.firstName;
        } else if (type === ActionType.EXPLAIN_MESSAGE) {
          interactionFlow.current = 'explain_message';
          text = `I didn't understand the selected message. Can you explain it in simple words?`;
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
        logGenieEvent('Option Selected', undefined, EventEnum.DATING_COACH_V2);
      },
      [
        chatRoomId,
        createdChatRoomId,
        isLoading,
        lastOtherMessage?.message_id,
        logGenieEvent,
        otherUserData?.firstName,
        otherUserData?.userId,
        selfId,
        sendGenieMessageMutation,
      ]
    );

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
          handleSendAction(mappedType, messageId);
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
              [{ image_url: newPath, image_caption: caption }]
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
    return (
      <Pressable
        style={{ flex: 1 }}
        onPress={() => {
          Keyboard.dismiss();
          onClose?.();
        }}
      >
        <BlurView
          experimentalBlurMethod="dimezisBlurView"
          intensity={50}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          tint="dark"
        />
        <Animated.View
          style={{
            position: 'absolute',
            bottom: bottomOffset,
            left: 0,
            right: 0,
          }}
        >
          <Pressable onPress={() => Keyboard.dismiss()}>
            {hasMessages || keyboardVisible ? (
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
                borderTopLeftRadius: borderRadii.md,
                borderTopRightRadius: borderRadii.md,
                maxHeight: maxSheetHeight,
                paddingBottom: safeAreaBottom,
              }}
            >
              {hasMessages && !keyboardVisible && !replyMessage ? (
                <MessagesView
                  avatarUrl={avatarUrl}
                  fetchNextPage={fetchNextPage}
                  hasNextPage={hasNextPage}
                  isFetchingNextPage={isFetchingNextPage}
                  lastMessageDetails={lastMessageDetails}
                  maxListHeight={maxListHeight}
                  messages={messages ?? []}
                  objectPronoun={objectPronoun}
                  replyMessaagesRef={replyMessaagesRef}
                  selfId={selfId}
                  sendMessageLoading={isLoading}
                  onCopyMessage={handleCopyMessage}
                  onReplyToMessage={onReplyToMessage}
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
                />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </Pressable>
    );
  }
);

export default React.memo(GnieV2);
const LargeGeneiHeader = React.memo(() => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          flex: 1,
          padding: dimensions[4],
        }}
      >
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={{ height: 80, aspectRatio: 1, marginRight: dimensions[4] }}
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
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingRight: dimensions[4],
      }}
    >
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          padding: dimensions[4],
        }}
      >
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={{ height: 32, aspectRatio: 1, marginRight: dimensions[3] }}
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
        <View
          style={{
            shadowColor: colors.common.black,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.35,
            shadowRadius: 4,
            elevation: 4,
          }}
        >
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
    const blueWithOpacity = '#DEEDF714';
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
        onPress: () => onSendAction?.(ActionType.PROFILE_SUMMARY),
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
      {
        title: 'Dating ideas',
        disabled: isLoading ? true : false,
        icon: <DatingIdeasIcon />,
        onPress: () => {
          setViewType?.();
          onSendAction?.(ActionType.DATE_IDEAS);
        },
      },
    ];
    return (
      <Animated.View
        style={{
          overflow: 'hidden',
        }}
      >
        {!keyboardVisible && (
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              marginTop: dimensions[4],
              gap: dimensions[5],
            }}
          >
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
            style={{ marginTop: dimensions[6] }}
          >
            {actions.map((action, index) => (
              <TouchableOpacity
                key={action.title}
                style={{
                  borderRadius: borderRadii.md,
                  borderWidth: 1.2,
                  borderColor: action.disabled
                    ? colors.divider.dividerWhiteDiv
                    : colors.others.darkSlateBlue,
                  width: 128,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: dimensions[4],
                  paddingVertical: dimensions[2],
                  marginLeft: dimensions[4],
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

        <View
          style={{
            gap: dimensions[1],
            backgroundColor: blueWithOpacity,
            marginHorizontal: dimensions[4],
            borderRadius: borderRadii.lg,
            marginTop: dimensions[7],
            paddingVertical: dimensions[3],
          }}
        >
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
              color: colors.typography.typoWhite,
            }}
          >
            You can ask
          </StyledText>
          <StyledText
            variant="b2"
            style={{
              textAlign: 'center',
              color: colors.typography.blueDisabled_2,
            }}
          >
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
    onReplyToMessage,
    replyMessaagesRef,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    sendMessageLoading,
    avatarUrl,
  }: {
    messages: GenieMessageModel[];
    lastMessageDetails: GenieMessageModel | null;
    maxListHeight: number;
    objectPronoun?: string;
    selfId?: number;
    sendMessageLoading?: boolean;
    avatarUrl?: string;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string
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
  }) => {
    const isWaitingForBot =
      !!lastMessageDetails &&
      lastMessageDetails.sender !== 0 &&
      lastMessageDetails.sender === selfId;

    const shimmerOpacity = useSharedValue(0);
    const shimmerHeight = useSharedValue(0);
    const shimmerAnimStyle = useAnimatedStyle(() => ({
      height: shimmerHeight.value,
      opacity: shimmerOpacity.value,
      overflow: 'hidden',
    }));

    useEffect(() => {
      shimmerOpacity.value = withTiming(isWaitingForBot ? 1 : 0, {
        duration: 250,
      });
      shimmerHeight.value = withTiming(isWaitingForBot ? 150 : 0, {
        duration: 250,
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isWaitingForBot]);

    const renderItem = useCallback(
      ({ item }: { item: GenieMessageModel }) => (
        <Pressable key={item.messageId}>
          <MessageBubble
            avatarUrl={avatarUrl}
            message={item}
            objectPronoun={objectPronoun}
            replyMessaagesRef={replyMessaagesRef}
            onCopyMessage={onCopyMessage}
            onReplyToMessage={onReplyToMessage}
          />
        </Pressable>
      ),
      [
        avatarUrl,
        objectPronoun,
        onCopyMessage,
        onReplyToMessage,
        replyMessaagesRef,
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
      }
    }, [sendMessageLoading]);
    return (
      <FlatList
        ref={flatListRef}
        inverted
        contentContainerStyle={{ paddingVertical: dimensions[5] }}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: maxListHeight, paddingHorizontal: dimensions[4] }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: dimensions[3],
              }}
            >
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
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
      />
    );
  }
);

const SHIMMER_DARK = '#1A3A52';
const SHIMMER_LIGHT = '#2A5070';

const RiyaThinkingShimmer = React.memo(() => {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        marginVertical: dimensions[1],
        borderRadius: borderRadii.md,
        borderColor: colors.primary.blueShadesBlue_3,
        paddingTop: dimensions[3],
        paddingBottom: dimensions[2],
      }}
    >
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          width: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[3],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[3],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[3],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[3],
        }}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: dimensions[2],
          marginTop: dimensions[2],
        }}
      >
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={{ height: 16, width: 16, borderRadius: borderRadii.full }}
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

const BOT_BUBBLE_BG = '#DEEDF714';

const MessageBubble = React.memo(
  ({
    message,
    objectPronoun = 'her',
    onCopyMessage,
    onReplyToMessage,
    replyMessaagesRef,
    avatarUrl,
  }: {
    message: GenieMessageModel;
    objectPronoun?: string;
    avatarUrl?: string;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string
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
    const [selectedTabIndex, setSelectedTabIndex] = useState(0);
    const [visibleMessageCount, setVisibleMessageCount] = useState(4);
    const [visibleReplyCount, setVisibleReplyCount] = useState(4);

    useEffect(() => {
      translateY.value = withSpring(0, { damping: 22, stiffness: 280 });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (message.type === 'dateStamp') {
      return null;
    }
    const isUser = message.sender !== 0;
    const text = isUser
      ? message.content.messages?.[0]?.text ?? ''
      : message.content.messages?.map((m) => m.text).join('\n') ?? '';

    const userBubbleStyle = {
      backgroundColor: colors.primary.blueShadesBlue_3,
      borderTopLeftRadius: borderRadii.md,
      borderBottomLeftRadius: borderRadii.md,
      borderBottomRightRadius: borderRadii.md,
      paddingVertical: dimensions[2],
      paddingHorizontal: dimensions[2.5],
      maxWidth: '80%',
    };

    const renderReplyContent = () => {
      const content = message.content.messages;
      if (!content?.length) return null;

      const visibleContent = content.slice(0, visibleReplyCount);
      return (
        <View style={{ marginTop: dimensions[5] }}>
          {visibleContent.map((c, index) => (
            <React.Fragment key={`${index}-${c.text}`}>
              {isUser ? (
                <View style={{ flexDirection: 'row' }}>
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
                <View
                  style={{
                    flexDirection: 'row',
                    gap: dimensions[2],
                    alignSelf: 'flex-start',
                  }}
                >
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
                <View
                  style={{
                    height: 1,
                    backgroundColor: colors.divider.dividerWhiteDiv,
                    marginVertical: dimensions[4],
                    opacity: 0.2,
                  }}
                />
              )}
            </React.Fragment>
          ))}
          {visibleReplyCount < content.length && (
            <TouchableOpacity
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                padding: dimensions[3],
                borderRadius: borderRadii.lg,
                backgroundColor: colors.common.black_30,
                marginTop: dimensions[5],
              }}
              onPress={() => setVisibleReplyCount((c) => c + 4)}
            >
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="b2-m"
              >
                Give more
              </StyledText>
            </TouchableOpacity>
          )}
        </View>
      );
    };

    const renderExplainContent = () => {
      const content = message.content.messages;
      if (!content?.length) return null;

      return (
        <View style={{ marginTop: dimensions[4] }}>
          {content.map((c, index) => (
            <View key={`${index}-${c.text}`}>
              {isUser ? (
                <View
                  style={{
                    flexDirection: 'row',
                  }}
                >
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
      return (
        <View style={{ marginTop: dimensions[6], gap: dimensions[6] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {tabs.map((tab, index) => {
              const isSelected = index === selectedTabIndex;
              return (
                <TouchableOpacity
                  key={tab.tabName}
                  style={{
                    alignItems: 'center',
                    borderColor: isSelected
                      ? colors.greenShades.gShadesGreen_8
                      : colors.primary.blueShadesBlue_3,
                    borderRadius: borderRadii.md,
                    borderWidth: 1,
                    flexDirection: 'row',
                    marginRight: dimensions[2],
                    paddingHorizontal: dimensions[3],
                    paddingVertical: dimensions[1],
                  }}
                >
                  <StyledText
                    variant="b2"
                    style={{
                      color: isSelected
                        ? colors.greenShades.gShadesGreen_8
                        : colors.typography.blueDisabled,
                    }}
                    onPress={() => {
                      setSelectedTabIndex(index);
                      setVisibleMessageCount(4);
                    }}
                  >
                    {tab.tabName}
                  </StyledText>
                </TouchableOpacity>
              );
            })}
          </View>
          <Reanimated.View
            key={selectedTabIndex}
            entering={FadeIn}
            exiting={FadeOut}
            layout={LinearTransition}
            style={{ gap: dimensions[3] }}
          >
            {selectedMessages.slice(0, visibleMessageCount).map((m, index) => (
              <Reanimated.View
                key={m.suggestionId ?? m.text}
                entering={FadeIn}
                exiting={FadeOut}
                layout={LinearTransition}
              >
                <View
                  style={{
                    alignSelf: 'flex-start',
                    flexDirection: 'row',
                    gap: dimensions[2],
                  }}
                >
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
                      onPress={() => onReplyToMessage?.(message, m)}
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
                {index <
                  selectedMessages.slice(0, visibleMessageCount).length - 1 && (
                  <View
                    style={{
                      backgroundColor: colors.divider.dividerWhiteDiv,
                      height: 1,
                      opacity: 0.1,
                      marginTop: dimensions[4],
                    }}
                  />
                )}
              </Reanimated.View>
            ))}
            {visibleMessageCount < selectedMessages.length && (
              <TouchableOpacity
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: dimensions[3],
                  borderRadius: borderRadii.lg,
                  backgroundColor: colors.common.black_30,
                  marginTop: dimensions[5],
                }}
                onPress={() => setVisibleMessageCount((c) => c + 4)}
              >
                <StyledText
                  style={{ color: colors.background.tidalGreen }}
                  variant="b2-m"
                >
                  Give more
                </StyledText>
              </TouchableOpacity>
            )}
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
        <View style={{ marginTop: dimensions[4], gap: dimensions[4] }}>
          {!!heading && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: dimensions[2],
              }}
            >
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
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                👤 About {objectPronoun}:
              </StyledText>
              <View>
                {about.map((item) => (
                  <View
                    key={item}
                    style={{ flexDirection: 'row', gap: dimensions[1] }}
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
                      }}
                    >
                      {item}
                    </StyledText>
                  </View>
                ))}
              </View>
            </View>
          )}
          <View
            style={{
              height: 1,
              backgroundColor: colors.divider.dividerWhiteDiv,
              opacity: 0.2,
            }}
          />
          {!!into?.length && (
            <View style={{ gap: dimensions[3] }}>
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
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {into.map((item) => (
                  <View
                    key={item}
                    style={{
                      backgroundColor: colors.common.black_30,
                      borderRadius: 100,
                      marginBottom: dimensions[2],
                      marginRight: dimensions[2],
                      paddingHorizontal: dimensions[3],
                      paddingVertical: dimensions[1],
                    }}
                  >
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
          <View
            style={{
              height: 1,
              backgroundColor: colors.divider.dividerWhiteDiv,
              opacity: 0.2,
            }}
          />
          {!!impress?.length && (
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                {`⚡ Impress ${objectPronoun}:`}
              </StyledText>
              <View>
                {impress.map((item) => (
                  <View
                    key={item}
                    style={{ flexDirection: 'row', gap: dimensions[1] }}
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
          {!!commonGround?.length && (
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                🤝 Common ground:
              </StyledText>
              {commonGround.map((item) => (
                <View
                  key={item}
                  style={{ flexDirection: 'row', gap: dimensions[1] }}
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
              <View
                style={{
                  height: 1.2,
                  opacity: 0.2,
                  backgroundColor: colors.divider.dividerWhiteDiv,
                  marginVertical: dimensions[4],
                }}
              />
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
            <View
              style={{
                height: 1.2,
                opacity: 0.2,
                backgroundColor: colors.divider.dividerWhiteDiv,
                marginVertical: dimensions[4],
              }}
            />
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
            alignSelf: isUser ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            marginVertical: dimensions[1],
            backgroundColor: isUser
              ? colors.primary.blueShadesBlue_3
              : BOT_BUBBLE_BG,
            borderRadius: borderRadii.md,
            paddingHorizontal: dimensions[3],
            paddingVertical: dimensions[2],
            borderWidth: 0.8,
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
        <View
          style={{
            alignSelf: 'flex-end',
            maxWidth: '75%',
            marginVertical: dimensions[1],
            paddingHorizontal: dimensions[3],
            paddingVertical: dimensions[2],
            backgroundColor: colors.someWhatBlack,
            borderTopLeftRadius: borderRadii.md,
            borderBottomLeftRadius: borderRadii.md,
            borderBottomRightRadius: borderRadii.md,
          }}
        >
          {imageUrl.startsWith('http') ? (
            <FastImage
              source={{ uri: imageUrl }}
              style={{
                width: '100%',
                aspectRatio: 0.8,
                borderTopLeftRadius: borderRadii.md,
                borderTopRightRadius: borderRadii.md,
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
            <View
              style={{
                borderBottomLeftRadius: borderRadii.md,
                borderBottomRightRadius: borderRadii.md,
                marginTop: dimensions[2],
              }}
            >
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
                <View
                  style={{
                    flexDirection: 'row',
                    gap: dimensions[2],
                    alignSelf: 'flex-start',
                  }}
                >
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
                  <View
                    style={{
                      backgroundColor: colors.divider.dividerWhiteDiv,
                      height: 1,
                    }}
                  />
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
      onSendImage?: (localImagePath: string) => void;
      replyMessage?: GenieMessageModel['content']['messages'][number] | null;
      hasMessages?: boolean;
      setViewType?: () => void;
      keyboardVisible?: boolean;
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
        onSendImage,
        replyMessage,
        hasMessages,
        setViewType,
        keyboardVisible,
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
        {
          title: 'Dating ideas',
          disabled: isLoading ? true : false,
          icon: <DatingIdeasIcon />,
          onPress: () => {
            setViewType?.();
            onActionSend?.(ActionType.DATE_IDEAS);
          },
        },
      ];
      const replyText = replyMessage?.text;
      return (
        <View style={{ marginTop: dimensions[3] }}>
          {!replyMessage && !!hasMessages && !keyboardVisible ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Pressable
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingLeft: dimensions[4],
                }}
              >
                {actions.map((action) => (
                  <TouchableOpacity
                    key={action.title}
                    disabled={action.disabled}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: dimensions[1.5],
                      paddingHorizontal: dimensions[2],
                      borderWidth: 1,
                      borderColor: colors.primary.blueShadesBlue_3,
                      borderRadius: borderRadii.full,
                      marginRight: dimensions[3],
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
              alignItems: 'center',
              marginHorizontal: dimensions[4],
              marginBottom: dimensions[3],
              marginTop: dimensions[5],
              borderRadius: replyMessage ? 20 : 40,
              borderWidth: 1,
              borderColor: colors.divider.dividerWhiteDiv,
              backgroundColor: colors.background.white,
              padding: dimensions[3],
            }}
          >
            {!!replyMessage && (
              <Reanimated.View
                entering={FadeIn}
                exiting={FadeOut}
                layout={LinearTransition}
                style={{
                  backgroundColor: colors.monoVariants.chillGrey_1,
                  padding: dimensions[3],
                  width: '100%',
                  flexDirection: 'row',
                  gap: dimensions[3],
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderRadius: borderRadii.md,
                }}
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
            {!!replyMessage && (
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.divider.dividerWhiteDiv,
                  width: '100%',
                  marginVertical: dimensions[3],
                }}
              />
            )}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: dimensions[3],
              }}
            >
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
              />
              {chatMessage.trim().length === 0 && !replyMessage ? (
                <ImageSendButton onSend={onSendImage ?? (() => {})} />
              ) : (
                <TouchableOpacity
                  style={{ opacity: !chatMessage ? 0.5 : 1 }}
                  onPress={handleSend}
                >
                  <FastImage
                    source={require('@images/chat-screen/sendbutton.webp')}
                    style={{ width: dimensions[6], height: dimensions[6] }}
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
