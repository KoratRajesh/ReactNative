import {
  ArrowDivider,
  CopyIcon,
  CrossIcon,
  ExplainIcon,
  StyledGradientText,
  StyledText,
} from '@components';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import { MessageIcon, WriteIcon } from '@components/oasis/Icon/OtherIcons';
import { ActionType } from './types';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useOtherUserDetailsQuery } from '@hooks';
import {
  useCreateGenieChatRoomMutation,
  useSendGenieMessageMutation,
} from '@hooks/genie';
import { useGenieChatMessagesQuery } from '@hooks/genie/useGenieMessagesQuery';
import { getSessionId } from '@hooks/genie/createSingleReadQuery';
import {
  BotType,
  GenieMessageModel,
  GenieMessageModelRaw,
} from '@api/v1/chat/send/types';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
    },
    ref
  ) => {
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

    const createChatRoomMutation = useCreateGenieChatRoomMutation();
    const { mutate: sendGenieMessageMutation, isLoading } =
      useSendGenieMessageMutation();
    const { data: aiMessages } = useGenieChatMessagesQuery({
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
        setKeyboardVisible(false);
        Animated.timing(bottomOffset, {
          toValue: 0,
          duration: e.duration || 250,
          useNativeDriver: false,
        }).start();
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
    console.log('>>notRepliedToPreviousMesssage', {
      notRepliedToPreviousMesssage,
      lastOtherMessage,
      lastSelfMessage,
    });
    const handleSend = (text: string, botType: BotType) => {
      if (!createdChatRoomId) return;
      const messageModel = getMessageModel(
        text,
        botType,
        selfId ?? 0,
        '',
        chatRoomId,
        createdChatRoomId,
        sessionId.current,
        otherUserData?.userId ?? 0
      );
      // console.log('>>model', messageModel);
      // return;
      sendGenieMessageMutation({
        otherUserId: otherUserData?.userId ?? 0,
        message: messageModel,
        botType,
        chatRoomId: createdChatRoomId,
        messageId: messageModel.message_id,
        parentMessageId: '',
        isRetry: false,
      });
    };

    const lastMessageRef = useRef(lastMessage);
    lastMessageRef.current = lastMessage;

    const handleSendAction = useCallback(
      (type: ActionType) => {
        if (isLoading) {
          return;
        }
        if (!createdChatRoomId || !type) return;
        const parentMessageId = lastOtherMessage?.message_id ?? '';
        let text = '';
        if (type === ActionType.REPLY_TO_MESSAGE) {
          text = `Can you suggest a few ideas on how to reply to ${otherUserData?.firstName} recent text`;
        } else if (type === ActionType.CONVERSATION_STARTER_V2) {
          text =
            'Hey, can you suggest conversation starter ideas for ' +
            otherUserData?.firstName;
        } else if (type === ActionType.EXPLAIN_MESSAGE) {
          text = `I didn't understand the selected message. Can you explain it in simple words?`;
        } else if (type === ActionType.PROFILE_SUMMARY) {
          text = `${otherUserData?.firstName}'s profile summary`;
        }
        const messageWithModel = getMessageModel(
          text,
          type as BotType,
          selfId || 0,
          parentMessageId,
          chatRoomId,
          createdChatRoomId,
          sessionId.current,
          otherUserData?.userId || 0,
          0,
          undefined,
          undefined
        );
        console.log('>>messageWithModel', messageWithModel);
        sendGenieMessageMutation({
          botType: type,
          chatRoomId: createdChatRoomId,
          isRetry: false,
          message: messageWithModel,
          messageId: messageWithModel.message_id,
          otherUserId: otherUserData?.userId ?? 0,
          parentMessageId,
        });
      },
      [
        chatRoomId,
        createdChatRoomId,
        isLoading,
        lastOtherMessage?.message_id,
        otherUserData?.firstName,
        otherUserData?.userId,
        selfId,
        sendGenieMessageMutation,
      ]
    );

    const navigation = useNavigation<NavigationProp>();

    const handleSendImage = useCallback(
      (localImagePath: string) => {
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
      },
      [
        chatRoomId,
        createdChatRoomId,
        navigation,
        otherUserData?.userId,
        selfId,
        sendGenieMessageMutation,
        isLoading,
      ]
    );
    const [replyMessage, setReplyMessage] = useState<
      GenieMessageModel['content']['messages'][number] | null
    >(null);
    const onReplyToMessage = useCallback(
      (message: GenieMessageModel['content']['messages'][number]) => {
        setReplyMessage(message);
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
            <GenieHeader onClose={onClose} />
            <LinearGradient
              colors={['#0A273E', '#071C2C']}
              end={{ x: 0, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={{
                borderTopLeftRadius: borderRadii.md,
                borderTopRightRadius: borderRadii.md,
                maxHeight: maxSheetHeight,
              }}
            >
              {hasMessages && !keyboardVisible ? (
                <MessagesView
                  lastMessageDetails={lastMessageDetails}
                  maxListHeight={maxListHeight}
                  messages={messages ?? []}
                  objectPronoun={objectPronoun}
                  selfId={selfId}
                  onCopyMessage={onCopyMessage}
                  onReplyToMessage={onReplyToMessage}
                />
              ) : (
                <EmptyState
                  avatarUrl={avatarUrl}
                  isLoading={isLoading}
                  keyboardVisible={keyboardVisible}
                  notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                  objectPronoun={objectPronoun}
                  possessivePronoun={possessivePronoun}
                  onSendAction={handleSendAction}
                />
              )}
              <View onLayout={onInputBoxLayout}>
                <ChatInputBox
                  avatarUrl={avatarUrl}
                  isLoading={isLoading}
                  notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                  objectPronoun={objectPronoun}
                  possessivePronoun={possessivePronoun}
                  replyMessage={replyMessage}
                  onActionSend={handleSendAction}
                  onClearReplyMessage={() => setReplyMessage(null)}
                  onSend={handleSend}
                  onSendImage={handleSendImage}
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
          style={{ height: 32, aspectRatio: 1, marginRight: dimensions[4] }}
        />
        <StyledText style={{ color: colors.typography.typoWhite }} variant="h4">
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
            borderWidth={1.2}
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
  }: {
    avatarUrl?: string;
    keyboardVisible: boolean;
    notRepliedToPreviousMesssage: boolean;
    objectPronoun?: string;
    possessivePronoun?: string;
    onSendAction?: (type: ActionType) => void;
    isLoading?: boolean;
  }) => {
    const quickActionsOpacity = useRef(new Animated.Value(1)).current;
    const quickActionsMaxHeight = useRef(new Animated.Value(300)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(quickActionsOpacity, {
          toValue: keyboardVisible ? 0 : 1,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(quickActionsMaxHeight, {
          toValue: keyboardVisible ? 0 : 300,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    }, [keyboardVisible, quickActionsMaxHeight, quickActionsOpacity]);

    const blueWithOpacity = '#DEEDF714';
    const actions = [
      {
        title: 'Conversation starter',
        icon: <MessageIcon />,
        disabled: isLoading ? true : false,
        onPress: () => onSendAction?.(ActionType.CONVERSATION_STARTER_V2),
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
        onPress: () => onSendAction?.(ActionType.REPLY_TO_MESSAGE),
      },
      {
        title: `Explain ${possessivePronoun} message`,
        disabled: isLoading ? true : !notRepliedToPreviousMesssage,
        icon: <ExplainIcon />,
        onPress: () => onSendAction?.(ActionType.EXPLAIN_MESSAGE),
      },
    ];

    return (
      <Animated.View
        style={{
          opacity: quickActionsOpacity,
          maxHeight: quickActionsMaxHeight,
          overflow: 'hidden',
        }}
      >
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: dimensions[6] }}
        >
          {actions.map((action) => (
            <TouchableOpacity
              key={action.title}
              style={{
                borderRadius: borderRadii.md,
                borderWidth: 1.2,
                borderColor: colors.divider.dividerWhiteDiv,
                width: 128,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: dimensions[4],
                paddingVertical: dimensions[2],
                marginLeft: dimensions[4],
                opacity: action.disabled ? 0.5 : 1,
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
        <View
          style={{
            gap: dimensions[1],
            backgroundColor: blueWithOpacity,
            marginHorizontal: dimensions[4],
            borderRadius: borderRadii.md,
            marginTop: dimensions[7],
            paddingVertical: dimensions[3],
          }}
        >
          <StyledText
            style={{ textAlign: 'center', color: colors.typography.typoWhite }}
            variant="b1-m"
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
  }: {
    messages: GenieMessageModel[];
    lastMessageDetails: GenieMessageModel | null;
    maxListHeight: number;
    objectPronoun?: string;
    selfId?: number;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string
    ) => void;
    onReplyToMessage?: (
      message: GenieMessageModel['content']['messages'][number]
    ) => void;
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
      shimmerHeight.value = withTiming(isWaitingForBot ? 110 : 0, {
        duration: 250,
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isWaitingForBot]);

    const renderItem = useCallback(
      ({ item }: { item: GenieMessageModel }) => (
        <Pressable key={item.messageId}>
          <MessageBubble
            message={item}
            objectPronoun={objectPronoun}
            onCopyMessage={onCopyMessage}
            onReplyToMessage={onReplyToMessage}
          />
        </Pressable>
      ),
      [objectPronoun, onCopyMessage, onReplyToMessage]
    );

    const keyExtractor = useCallback(
      (item: GenieMessageModel) => item.messageId,
      []
    );
    console.log('>>messages', messages);
    return (
      <FlatList
        inverted
        contentContainerStyle={{ paddingVertical: dimensions[5] }}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: maxListHeight, paddingHorizontal: dimensions[4] }}
        ListHeaderComponent={
          <Reanimated.View style={shimmerAnimStyle}>
            <RiyaThinkingShimmer />
          </Reanimated.View>
        }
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
        paddingHorizontal: dimensions[3],
        paddingTop: dimensions[3],
        paddingBottom: dimensions[2],
      }}
    >
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          width: '55%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[2],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[1.5],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[1.5],
        }}
      />
      <ShimmerPlaceholder
        shimmerColors={[SHIMMER_DARK, SHIMMER_LIGHT, SHIMMER_DARK]}
        style={{
          height: 10,
          minWidth: '100%',
          borderRadius: borderRadii.sm,
          marginBottom: dimensions[1.5],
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
  }: {
    message: GenieMessageModel;
    objectPronoun?: string;
    onCopyMessage?: (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string
    ) => void;
    onReplyToMessage?: (
      message: GenieMessageModel['content']['messages'][number]
    ) => void;
  }) => {
    const translateY = useSharedValue(40);
    const bubbleAnimStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
    }));
    const [selectedTabIndex, setSelectedTabIndex] = useState(0);
    const [visibleMessageCount, setVisibleMessageCount] = useState(4);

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

      return (
        <View style={{ marginTop: dimensions[4] }}>
          {content.map((c, index) => (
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
                      color: colors.typography.typoWhite,
                      flex: 1,
                      flexShrink: 1,
                    }}
                  >
                    {c.text}
                  </StyledText>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      onPress={() => {
                        onReplyToMessage?.(c);
                      }}
                    >
                      <FastImage
                        source={require('@images/behaviour-score/edit.webp')}
                        tintColor={colors.background.tidalGreen}
                        style={{
                          width: 16,
                          height: 16,
                          marginRight: dimensions[2],
                        }}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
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
              {!isUser && index < content.length - 1 && (
                <View
                  style={{
                    height: 1,
                    backgroundColor: colors.divider.dividerWhiteDiv,
                    marginVertical: dimensions[3],
                  }}
                />
              )}
            </React.Fragment>
          ))}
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
                    variant="b2"
                    style={{
                      color: colors.typography.typoWhite,
                      marginBottom: dimensions[1],
                    }}
                  >
                    {c.subHeader}
                  </StyledText>
                  <StyledText
                    variant="b2"
                    style={{
                      color: colors.typography.typoWhite,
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
      const tabs = message.content?.tabs ?? [];
      const selectedMessages = tabs[selectedTabIndex]?.messages ?? [];
      return (
        <View style={{ marginTop: dimensions[4], gap: dimensions[3] }}>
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
                    variant="b2-m"
                    style={{
                      color: colors.typography.typoWhite,
                      flex: 1,
                      flexShrink: 1,
                    }}
                  >
                    {m.text}
                  </StyledText>
                  <View style={{ alignItems: 'center', flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => onReplyToMessage?.(m)}>
                      <FastImage
                        source={require('@images/behaviour-score/edit.webp')}
                        tintColor={colors.background.tidalGreen}
                        style={{
                          height: 16,
                          marginRight: dimensions[2],
                          width: 16,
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
                {index <
                  selectedMessages.slice(0, visibleMessageCount).length - 1 && (
                  <View
                    style={{
                      backgroundColor: colors.divider.dividerWhiteDiv,
                      height: 1,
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
      console.log('>>profileSummary', message);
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
      const { about, into, impress, commonGround } = message.content;
      return (
        <View style={{ marginTop: dimensions[4], gap: dimensions[4] }}>
          {!!about?.length && (
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                👤 About {objectPronoun}:
              </StyledText>
              {about.map((item) => (
                <View key={item}>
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
                      marginBottom: dimensions[1],
                      marginRight: dimensions[1],
                      paddingHorizontal: dimensions[3],
                      paddingVertical: dimensions[1],
                    }}
                  >
                    <StyledText
                      style={{ color: colors.typography.typoWhite }}
                      variant="b2"
                    >
                      {item}
                    </StyledText>
                  </View>
                ))}
              </View>
            </View>
          )}
          {!!impress?.length && (
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                {`⚡ Impress ${objectPronoun}:`}
              </StyledText>
              {impress.map((item) => (
                <View key={item}>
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
          {!!commonGround?.length && (
            <View style={{ gap: dimensions[3] }}>
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-b"
              >
                🤝 Common ground:
              </StyledText>
              {commonGround.map((item) => (
                <View key={item}>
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
        <View style={{ height: 200, width: 100, backgroundColor: 'red' }} />
      );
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
        <View style={{ height: 200, width: 100, backgroundColor: 'red' }} />
      );
    };

    const content = (() => {
      console.log(message);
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
        default:
          return renderDefaultContent();
      }
    })();

    return <Reanimated.View style={bubbleAnimStyle}>{content}</Reanimated.View>;
  }
);
const ChatInputBox = React.memo(
  ({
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
  }: {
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
  }) => {
    const [chatMessage, setChatMessage] = useState('');

    const handleSend = () => {
      if (!chatMessage.trim() || isLoading) return;
      onSend(
        chatMessage.trim(),
        replyMessage ? 'FREE_TEXT_REPLY' : 'TEXT_REPLY'
      );
      setChatMessage('');
      onClearReplyMessage?.();
    };

    const actions = [
      {
        title: 'Conversation starter',
        icon: <MessageIcon />,
        disabled: isLoading ? true : false,
        onPress: () => onActionSend?.(ActionType.CONVERSATION_STARTER_V2),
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
        onPress: () => onActionSend?.(ActionType.PROFILE_SUMMARY),
      },
      {
        title: `How to reply ${objectPronoun}?`,
        disabled: isLoading ? true : !notRepliedToPreviousMesssage,
        icon: <WriteIcon />,
        onPress: () => onActionSend?.(ActionType.REPLY_TO_MESSAGE),
      },
      {
        title: `Explain ${possessivePronoun} message`,
        disabled: isLoading ? true : !notRepliedToPreviousMesssage,
        icon: <ExplainIcon />,
        onPress: () => onActionSend?.(ActionType.EXPLAIN_MESSAGE),
      },
    ];
    const replyText = replyMessage?.text;
    return (
      <View style={{ marginTop: dimensions[3] }}>
        {!replyMessage && (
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
        )}

        <View
          style={{
            alignItems: 'center',
            marginHorizontal: dimensions[4],
            marginBottom: dimensions[3],
            marginTop: dimensions[5],
            borderRadius: borderRadii.md,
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
                borderRadius: borderRadii.md,
                padding: dimensions[3],
                width: '100%',
                flexDirection: 'row',
                gap: dimensions[3],
                alignItems: 'center',
                justifyContent: 'space-between',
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
              multiline
              placeholder={!replyMessage ? 'Ask riya...' : 'How to tweak'}
              placeholderTextColor={colors.typography.tDisabled}
              value={chatMessage}
              style={{
                flex: 1,
                color: colors.typography.vampireBlack,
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
);
