import * as Haptics from 'expo-haptics';
import {
  CenterModal,
  CenterModalRef,
  CrossIcon,
  Divider,
  LanguageIcon,
  LockIcon,
  ScreenFrame,
  SendIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';
import { QueryKeyGenerator } from '@utils';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import {
  useSendMatchMakerTurnMutation,
  useStartMatchMakerChatQuery,
  useUserDetailsQuery,
} from '@hooks';
import { LeftAngleTriangle2 } from '@components/shapes/Triangle/Triangle';
import { Props } from './types';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { ReplyProvider } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { useQuery } from '@tanstack/react-query';
// import { LinearGradient } from 'expo-linear-gradient';

const thinkingPhrases = [
  'Riya is thinking',
  'Riya is understanding',
  'Riya’s analysing',
  'Riya’s processing',
];

type MatchMakerChatListItem = {
  id: number;
  type: 'AI' | 'USER' | 'THINKING' | 'CHAT_ENDED';
  message: string;
  senderName?: string;
  senderAvatar?: Source;
};

const leftTriangle = <LeftAngleTriangle2 color={'#264A67'} size={12} />;
const rightTriangle = <LeftAngleTriangle2 color={'#050505'} size={12} />;

const TypingMessage = ({
  message,
  isAI,
  isLast,
  onFinished,
}: {
  message: string;
  isAI: boolean;
  isLast: boolean;
  onFinished?: () => void;
}) => {
  const [displayText, setDisplayText] = useState(isAI && isLast ? '' : message);
  const [isTyping, setIsTyping] = useState(isAI && isLast);

  useEffect(() => {
    if (!isAI || !isLast) {
      setDisplayText(message);
      setIsTyping(false);
      return;
    }

    if (displayText.length < message.length) {
      setIsTyping(true);
      let index = 0;
      const interval = setInterval(() => {
        setDisplayText(message.substring(0, index + 1));
        index++;
        if (index % 3 === 0) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (index >= message.length) {
          clearInterval(interval);
          setIsTyping(false);
          onFinished?.();
        }
      }, 15);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, isAI, isLast]);

  return (
    <StyledText
      variant="b2"
      style={{
        color: isAI ? colors.common.white : colors.typography.blueDisabled,
        flex: 1,
      }}
    >
      {displayText}
      {isTyping ? (
        <StyledText style={{ color: colors.common.white }}> █</StyledText>
      ) : null}
    </StyledText>
  );
};

const ThinkingDotsText = ({ message }: { message: string }) => {
  const [dots, setDots] = useState('.');
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        if (prev === '.') return '..';
        if (prev === '..') return '...';
        return '.';
      });
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <StyledText style={styles.thinkingText} variant="b2-m">
      {message}
      {dots}
    </StyledText>
  );
};

export const MatchMakerChatWrapper = ({
  type,
  source,
  onSuccess,
  onClose,
}: Props) => {
  const textInputRef = useRef<ChatInputboxRef>(null);
  const { top } = useSafeAreaInsets();
  const headerWrapper = {
    paddingTop: Math.max(dimensions[12], top),
  };

  const { data: userData } = useUserDetailsQuery();
  const userName = userData?.firstName || 'You';

  const queryClient = useQueryClient();
  const messagesKey = QueryKeyGenerator.MatchMakerChatMessages(type);
  const { data: messages = [] } = useQuery<MatchMakerChatListItem[]>({
    queryKey: messagesKey,
    enabled: false,
    initialData: [],
  });

  const initialMessagesCount = useRef(messages.length);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [typedIds, setTypedIds] = useState(new Set<number>());

  const startMatchMakerQuery = useStartMatchMakerChatQuery({
    interview_type: type,
    enabled: !!type && !sessionId,
  });

  const { data: startData } = startMatchMakerQuery;

  useEffect(() => {
    if (startData?.session_id && !sessionId) {
      setSessionId(startData.session_id);
      const botMsg: MatchMakerChatListItem = {
        id: Date.now(),
        type: 'AI',
        message: startData.bot_text,
        senderName: 'Riya',
        senderAvatar: require('@images/chat-screen/dating-coach.webp'),
      };
      queryClient.setQueryData(
        messagesKey,
        (prev: MatchMakerChatListItem[] | undefined) =>
          prev?.length === 0 ? [botMsg] : prev
      );
    }
  }, [startData, sessionId, queryClient, messagesKey]);

  const { mutate: sendTurn, isLoading: isSending } =
    useSendMatchMakerTurnMutation({
      onSuccess: (data) => {
        const botMsg: MatchMakerChatListItem = {
          id: Date.now(),
          type: 'AI',
          message: data.bot_text,
          senderName: 'Riya',
          senderAvatar: require('@images/chat-screen/dating-coach.webp'),
        };
        queryClient.setQueryData(
          messagesKey,
          (prev: MatchMakerChatListItem[] | undefined) => [
            ...(prev || []).filter((m) => m.type !== 'THINKING'),
            botMsg,
          ]
        );
        if (data.is_done) {
          // Handle chat finished state if needed
        }
      },
    });

  useEffect(() => {
    console.log(
      'MatchMakerChatWrapper mounted with source:',
      source,
      !!onSuccess
    );
  }, [source, onSuccess]);

  const title =
    type === 'about_me'
      ? 'Share your story with Riya'
      : 'Riya find your "Best match"';

  const confirmationModalRef = useRef<CenterModalRef>(null);
  const onPressEndCall = () => {
    confirmationModalRef.current?.present();
  };
  const onPressKeepTalking = () => {
    confirmationModalRef.current?.dismiss();
  };
  const onPressSaveMyResponses = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    onClose?.();
  }, [onClose]);

  const [chatMessage, setChatMessage] = useState('');

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        chatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const chatListRef = useRef<FlashListRef<MatchMakerChatListItem>>(null);
  const headerView = (
    <View style={styles.headerView}>
      <StyledText style={styles.headerTitle} variant="c1-m">
        Quick things to know:
      </StyledText>
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LanguageIcon color={colors.typography.typoSecondary} size={14} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Riya responds in English but she understands any language you speak.`}
        </StyledText>
      </View>
      <View style={styles.divider} />
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LockIcon color={colors.typography.typoSecondary} size={12} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Voice data stay private.`}
        </StyledText>
      </View>
    </View>
  );

  const footerView = (
    <View
      style={{
        backgroundColor: colors.primary.yaleBlue,
      }}
    />
  );

  const progress = useSharedValue(100);
  useEffect(() => {
    progress.value = withTiming(0, { duration: 20000 });
  }, [progress]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const analysingPreferenceView = () => (
    <View
      style={{
        backgroundColor: colors.typography.vampireBlack,
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <StyledText style={{ color: colors.common.white }} variant="b2-m">
        Riya is analysing your preference
      </StyledText>
      <View
        style={{
          backgroundColor: colors.typography.onyx,
          height: 3,
          left: 0,
          position: 'absolute',
          right: 0,
          bottom: 0,
        }}
      >
        <Animated.View
          style={[
            {
              backgroundColor: colors.background.tidalGreen,
              height: '100%',
            },
            animatedProgressStyle,
          ]}
        />
      </View>
    </View>
  );

  const renderListItem = useCallback(
    ({ item, index }: { item: MatchMakerChatListItem; index: number }) => {
      const { type, message, senderName, senderAvatar, id } = item;
      const isLast = index === messages.length - 1;
      const shouldAnimate =
        isLast && index >= initialMessagesCount.current && !typedIds.has(id);
      const isAI = type === 'AI';
      if (type === 'CHAT_ENDED') {
        return (
          <StyledText style={styles.chatEndText} variant="b2">
            {message}
          </StyledText>
        );
      }
      if (type === 'THINKING') {
        return (
          <View style={styles.thinkingContainer}>
            <FastImage source={senderAvatar} style={styles.avatar} />
            <ThinkingDotsText message={message} />
          </View>
        );
      }
      return (
        <View
          style={[
            styles.bubbleContainer,
            isAI ? styles.aiContainer : styles.userContainer,
          ]}
        >
          {isAI ? (
            <View style={styles.botTriangleContainer}>{leftTriangle}</View>
          ) : (
            <View style={styles.userTriangleContainer}>{rightTriangle}</View>
          )}
          <View
            style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble]}
          >
            <View style={styles.bubbleHeader}>
              <FastImage source={senderAvatar} style={styles.avatar} />
              <StyledText style={styles.senderName} variant="c1-m">
                {senderName}
              </StyledText>
            </View>
            <TypingMessage
              isAI={isAI}
              isLast={shouldAnimate}
              message={message}
              onFinished={() => setTypedIds((prev) => new Set(prev).add(id))}
            />
          </View>
        </View>
      );
    },
    [messages.length, typedIds]
  );

  const onPressSend = (text?: string | unknown) => {
    const messageToSend = typeof text === 'string' ? text : chatMessage;
    if (!messageToSend.trim() || !sessionId || isSending) return;

    const userMsg: MatchMakerChatListItem = {
      id: Date.now(),
      type: 'USER',
      message: messageToSend,
      senderName: userName,
      senderAvatar: { uri: userData?.userMedia?.[0]?.photoUrl ?? '' },
    };

    const thinkingMsg: MatchMakerChatListItem = {
      id: Date.now() + 1,
      type: 'THINKING',
      message:
        thinkingPhrases[Math.floor(Math.random() * thinkingPhrases.length)],
      senderAvatar: require('@images/chat-screen/dating-coach.webp'),
    };

    queryClient.setQueryData(
      messagesKey,
      (prev: MatchMakerChatListItem[] | undefined) => [
        ...(prev || []),
        userMsg,
        thinkingMsg,
      ]
    );
    setChatMessage('');
    textInputRef.current?.setText('');

    sendTurn({
      session_id: sessionId as string,
      text: messageToSend,
    });
  };

  const showAnalyse = false;
  const handleChangeChatMessage = useCallback((text: string) => {
    setChatMessage(text);
  }, []);

  return (
    <ReplyProvider>
      <ScreenFrame
        colors={['#071F31', '#06131E']}
        screenName="match-maker-chat"
      >
        <KeyboardAdjustableFrame keyboardGap={8}>
          <View style={styles.wrapper}>
            {/* <LinearGradient
              colors={['#071F31', '#06131E']}
              end={{ x: 0, y: 0 }}
              start={{ x: 0, y: 1 }}
              style={styles.bgOverlay}
            /> */}
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            <View style={[styles.header, headerWrapper]}>
              <View style={styles.headerWrapper}>
                <Pressable style={styles.closeButton} onPress={onPressEndCall}>
                  <CrossIcon color={colors.common.white} size={dimensions[5]} />
                </Pressable>
                <StyledText style={styles.title}>{title}</StyledText>
              </View>
            </View>
            <View style={styles.listWrapper}>
              <FlashList<MatchMakerChatListItem>
                ref={chatListRef}
                ListFooterComponent={footerView}
                ListHeaderComponent={headerView}
                contentContainerStyle={styles.contentContainerStyle}
                data={messages}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderListItem}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
              />
              <Show when={showAnalyse}>{analysingPreferenceView()}</Show>
            </View>
            <View style={styles.chatInputWrapper}>
              <View style={styles.footer}>
                <ChatInputBox
                  ref={textInputRef}
                  placeholder="Write answer"
                  otherRenderedMessageOptions={
                    <Pressable style={styles.sendButton} onPress={onPressSend}>
                      <SendIcon
                        color={colors.common.white}
                        fillColor={colors.divider.dividerBlueDiv}
                        size={26}
                      />
                    </Pressable>
                  }
                  onChangeText={handleChangeChatMessage}
                  onSend={onPressSend}
                />
              </View>
              {isSending ? <View style={styles.overlay} /> : null}
            </View>
          </View>
        </KeyboardAdjustableFrame>
        <CenterModal
          ref={confirmationModalRef}
          wrapperStyle={styles.confirmationModal}
        >
          <StyledText style={styles.confirmationTitle} variant="h3">
            Leaving this chat?
          </StyledText>
          <View style={styles.confirmationOptions}>
            <TouchableOpacity
              style={styles.confirmationOption}
              onPress={onPressSaveMyResponses}
            >
              <StyledText style={styles.confirmationOptionText}>
                Yes, save my anwser
              </StyledText>
            </TouchableOpacity>
            <Divider color={colors.divider.dividerWhiteDiv} />
            <TouchableOpacity
              style={styles.confirmationOption}
              onPress={onPressKeepTalking}
            >
              <StyledText style={styles.confirmationOptionText}>
                Continue chatting
              </StyledText>
            </TouchableOpacity>
          </View>
        </CenterModal>
      </ScreenFrame>
    </ReplyProvider>
  );
};
