import { ArrowDivider, StyledGradientText, StyledText } from '@components';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import BotIcon from '@components/oasis/Icon/Bot';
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
  GenieMessageModel,
  GenieMessageModelRaw,
} from '@api/v1/chat/send/types';
import { transformGenieMessage } from '@hooks/chatData/utils/transformRawMessage';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { ImageSendButton } from '../../../../components';
import { NewGenieViewProps } from './types';
import { getMessageModel } from '@utils/utility';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export type GeneiV2Ref = {
  getMessages: () => GenieMessageModel[];
};

const GnieV2 = forwardRef<GeneiV2Ref, NewGenieViewProps>(
  (
    { avatarUrl, onClose, chatRoomId, lastMessage, otherUserData, selfId },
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

    const notRepliedToPreviousMesssage =
      lastMessage != null &&
      'senderId' in lastMessage &&
      (lastMessage as { senderId: number }).senderId !== selfId;

    const handleSend = (text: string) => {
      if (!createdChatRoomId) return;
      const messageModel = getMessageModel(
        text,
        'TEXT_MESSAGE',
        selfId ?? 0,
        '',
        chatRoomId,
        createdChatRoomId,
        sessionId.current,
        otherUserData?.userId ?? 0
      );
      sendGenieMessageMutation({
        otherUserId: otherUserData?.userId ?? 0,
        message: messageModel,
        botType: 'TEXT_MESSAGE',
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
        if (!createdChatRoomId) return;
        const parentMessageId =
          (lastMessageRef.current as { messageId?: string })?.messageId ?? '';
        let text = '';
        if (type === ActionType.REPLY_TO_MESSAGE) {
          text = `Can you suggest a few ideas on how to reply to ${otherUserData?.firstName} recent text`;
        } else if (type === ActionType.EXPLAIN_MESSAGE) {
          text = `I didn't understand the selected message. Can you explain it in simple words?`;
        }
        const messageModel = getMessageModel(
          text,
          type as unknown as 'TEXT_MESSAGE',
          selfId ?? 0,
          parentMessageId,
          chatRoomId,
          createdChatRoomId,
          sessionId.current,
          otherUserData?.userId ?? 0
        );
        sendGenieMessageMutation({
          botType: type as unknown as 'TEXT_MESSAGE',
          chatRoomId: createdChatRoomId,
          isRetry: false,
          message: messageModel,
          messageId: messageModel.message_id,
          otherUserId: otherUserData?.userId ?? 0,
          parentMessageId,
        });
      },
      [
        chatRoomId,
        createdChatRoomId,
        otherUserData?.firstName,
        otherUserData?.userId,
        selfId,
        sendGenieMessageMutation,
      ]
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
              colors={['#0A273E', '#071C2C', '#061C2C', '#030B11', '#050505']}
              end={{ x: 0, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={{
                borderTopLeftRadius: borderRadii.md,
                borderTopRightRadius: borderRadii.md,
                maxHeight: maxSheetHeight,
              }}
            >
              {hasMessages ? (
                <MessagesView
                  lastMessageDetails={lastMessageDetails}
                  maxListHeight={maxListHeight}
                  messages={messages ?? []}
                  selfId={selfId}
                />
              ) : (
                <EmptyState
                  avatarUrl={avatarUrl}
                  keyboardVisible={keyboardVisible}
                  notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                  objectPronoun={objectPronoun}
                  possessivePronoun={possessivePronoun}
                />
              )}
              <View onLayout={onInputBoxLayout}>
                <ChatInputBox
                  avatarUrl={avatarUrl}
                  isLoading={isLoading}
                  notRepliedToPreviousMesssage={notRepliedToPreviousMesssage}
                  objectPronoun={objectPronoun}
                  possessivePronoun={possessivePronoun}
                  onActionSend={handleSendAction}
                  onSend={handleSend}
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
  }: {
    avatarUrl?: string;
    keyboardVisible: boolean;
    notRepliedToPreviousMesssage: boolean;
    objectPronoun?: string;
    possessivePronoun?: string;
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
        disabled: false,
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
        disabled: false,
      },
      {
        title: `How to reply ${objectPronoun}?`,
        disabled: true,
        icon: <WriteIcon />,
      },
      {
        title: `Explain ${possessivePronoun} message`,
        disabled: true,
        icon: null,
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
          style={{ width: '100%', marginTop: dimensions[6] }}
        >
          {actions.map((action) => (
            <TouchableOpacity
              key={action.title}
              disabled={action.disabled}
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
            flex: 1,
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
    selfId,
  }: {
    messages: GenieMessageModel[];
    lastMessageDetails: GenieMessageModel | null;
    maxListHeight: number;
    selfId?: number;
  }) => {
    const isWaitingForBot =
      !!lastMessageDetails &&
      lastMessageDetails.sender !== 0 &&
      lastMessageDetails.sender === selfId;

    const renderItem = useCallback(
      ({ item }: { item: GenieMessageModel }) => (
        <MessageBubble message={item} />
      ),
      []
    );

    const keyExtractor = useCallback(
      (item: GenieMessageModel) => item.messageId,
      []
    );

    return (
      <FlatList
        inverted
        ListHeaderComponent={isWaitingForBot ? <RiyaThinkingShimmer /> : null}
        contentContainerStyle={{ paddingVertical: dimensions[5] }}
        data={[...messages].reverse()}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        style={{
          maxHeight: maxListHeight,
          paddingHorizontal: dimensions[4],
        }}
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
  ({ message }: { message: GenieMessageModel }) => {
    const isUser = message.sender !== 0;
    const text = isUser
      ? message.content.messages?.[0]?.text ?? ''
      : message.content.messages?.map((m) => m.text).join('\n') ?? '';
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
        <StyledText style={{ color: colors.typography.typoWhite }} variant="b2">
          {text}
        </StyledText>
      </View>
    );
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
  }: {
    onSend: (text: string) => void;
    isLoading?: boolean;
    avatarUrl?: string;
    notRepliedToPreviousMesssage?: boolean;
    objectPronoun?: string;
    possessivePronoun?: string;
    onActionSend?: (type: ActionType) => void;
  }) => {
    const [chatMessage, setChatMessage] = useState('');

    const handleSend = () => {
      if (!chatMessage.trim() || isLoading) return;
      onSend(chatMessage.trim());
      setChatMessage('');
    };

    const actions = [
      {
        title: 'Conversation starter',
        icon: <MessageIcon />,
        disabled: false,
        onPress: undefined as (() => void) | undefined,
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
        disabled: false,
        onPress: undefined as (() => void) | undefined,
      },
      {
        title: `How to reply ${objectPronoun}?`,
        disabled: !notRepliedToPreviousMesssage,
        icon: <WriteIcon />,
        onPress: () => onActionSend?.(ActionType.REPLY_TO_MESSAGE),
      },
      {
        title: `Explain ${possessivePronoun} message`,
        disabled: !notRepliedToPreviousMesssage,
        icon: <BotIcon color={colors.typography.tDisabled} size={16} />,
        onPress: () => onActionSend?.(ActionType.EXPLAIN_MESSAGE),
      },
    ];
    return (
      <View style={{ marginTop: dimensions[3] }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
        </ScrollView>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginHorizontal: dimensions[4],
            marginBottom: dimensions[3],
            marginTop: dimensions[5],
            borderRadius: borderRadii.full,
            borderWidth: 1,
            borderColor: colors.divider.dividerWhiteDiv,
            paddingHorizontal: dimensions[3],
            paddingVertical: dimensions[2],
            backgroundColor: colors.background.white,
          }}
        >
          <TextInput
            multiline
            placeholder="Ask riya..."
            placeholderTextColor={colors.typography.tDisabled}
            style={{ flex: 1, color: colors.typography.vampireBlack }}
            value={chatMessage}
            onChangeText={setChatMessage}
          />
          {chatMessage.trim().length === 0 ? (
            <ImageSendButton onSend={() => {}} />
          ) : (
            <TouchableOpacity onPress={handleSend}>
              <FastImage
                source={require('@images/chat-screen/sendbutton.webp')}
                style={{ width: dimensions[6], height: dimensions[6] }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }
);
