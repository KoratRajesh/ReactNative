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
import {
  Modal,
  Platform,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import { QueryKeyGenerator } from '@utils';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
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
  useEndMatchMakerChatMutation,
  useFetchInitData,
  useInitDataMutation,
} from '@hooks';
import { LeftAngleTriangle2 } from '@components/shapes/Triangle/Triangle';
import { Props } from './types';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { ReplyProvider } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';

const thinkingPhrases = [
  'Riya is thinking',
  'Riya is understanding',
  'Riya is analysing',
  'Riya is processing',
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

const MatchMakerChatWrapper = ({
  type,
  onSuccess,
  onFirstMessage,
  flow,
  // source,
  // onError,
  onEndPress,
  onPressStopChat,
  onStopContinueChat,
}: Props) => {
  const navigation = useNavigation();
  const textInputRef = useRef<ChatInputboxRef>(null);
  const { top, bottom } = useSafeAreaInsets();
  const headerWrapper = {
    paddingTop: Math.max(dimensions[12], top),
  };

  const { data: userData } = useUserDetailsQuery();
  const userName = userData?.firstName || 'You';
  const { data: configData } = useFetchInitData({});
  const { mutate: initMutate } = useInitDataMutation();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAnalyse, setShowAnalyse] = useState(false);

  const shownQuickThingsInMMChat =
    configData?.userAppConfig?.shownQuickThingsInMMChat ?? false;
  const [hideHeader, setHideHeader] = useState(shownQuickThingsInMMChat);
  useEffect(() => {
    if (shownQuickThingsInMMChat) {
      setHideHeader(true);
    }
  }, [shownQuickThingsInMMChat]);

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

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
  const firstMessageSent = useRef(false);
  const { mutate: endChat } = useEndMatchMakerChatMutation({
    onSuccess: () => {
      setSessionId(null);
      setTypedIds(new Set());
      firstMessageSent.current = false;
      queryClient.setQueryData(messagesKey, []);
      queryClient.removeQueries({
        queryKey: QueryKeyGenerator.MatchMakerChatStart(type),
      });
    },
  });

  const startMatchMakerQuery = useStartMatchMakerChatQuery({
    interview_type: type,
    meeting_from_flow: flow,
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
          onSave('call_concluded');
        }
      },
    });

  const [delayedIsSending, setDelayedIsSending] = useState(false);
  useEffect(() => {
    if (isSending) {
      setDelayedIsSending(true);
    } else {
      const timer = setTimeout(() => setDelayedIsSending(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isSending]);

  const title =
    type === 'about_me'
      ? 'Share your story with Riya'
      : 'Riya find your "Best match"';

  const onPressCloseHeader = () => {
    setHideHeader(true);
    if (!shownQuickThingsInMMChat) {
      initMutate({ shownQuickThingsInMMChat: true });
    }
  };

  const confirmationModalRef = useRef<CenterModalRef>(null);
  const closeActionRef = useRef('');

  const onPressEndCall = useCallback(
    (isFromSwipeBack?: boolean) => {
      closeActionRef.current = isFromSwipeBack ? 'swipe_back' : 'close_button';
      const chat_count = messages.length;
      const user_chat_count = messages.filter((m) => m.type === 'USER').length;
      const properties = {
        chat_count,
        user_chat_count,
        chat_close_action: closeActionRef.current,
      };
      onEndPress?.(properties);
      confirmationModalRef.current?.present();
    },
    [messages, onEndPress]
  );

  const onPressKeepTalking = () => {
    const chat_count = messages.length;
    const user_chat_count = messages.filter((m) => m.type === 'USER').length;
    const properties = {
      chat_count,
      user_chat_count,
      chat_close_action: closeActionRef.current,
    };
    onStopContinueChat?.(properties);
    confirmationModalRef.current?.dismiss();
  };

  const onSave = useCallback(
    async (chat_ended_by: string) => {
      const chat_count = messages.length;
      const user_chat_count = messages.filter((m) => m.type === 'USER').length;
      setShowAnalyse(true);
      setTimeout(() => {
        setShowSuccess(true);
        if (flow === 'onboarding') {
          setTimeout(() => {
            onSuccess?.({
              session_id: sessionId,
              chat_ended_by,
              chat_count,
              user_chat_count,
            });
            setShowSuccess(false);
            queryClient.setQueryData(messagesKey, []);
            setSessionId(null);
            firstMessageSent.current = false;
          }, 700);
        } else {
          setTimeout(() => {
            setShowSuccess(false);
            onSuccess?.({
              session_id: sessionId,
              chat_ended_by,
              chat_count,
              user_chat_count,
            });
            queryClient.setQueryData(messagesKey, []);
            setSessionId(null);
            firstMessageSent.current = false;
          }, 5000);
        }
      }, 2000);
    },
    [flow, messages, onSuccess, sessionId, queryClient, messagesKey]
  );

  const onAnimationFinish = useCallback(() => {}, []);

  const allowGoBackRef = useRef(false);
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (allowGoBackRef.current) {
        return;
      }
      e.preventDefault();
      onPressEndCall(true);
    });
    return unsubscribe;
  }, [navigation, onPressEndCall]);

  const onPressSaveMyResponses = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    const chat_count = messages.length;
    const user_chat_count = messages.filter((m) => m.type === 'USER').length;
    const properties = {
      chat_count,
      user_chat_count,
      chat_close_action: closeActionRef.current,
    };
    allowGoBackRef.current = true;
    onPressStopChat?.(properties);
    queryClient.removeQueries({
      queryKey: QueryKeyGenerator.MatchMakerChatStart(type),
    });
    if (sessionId) {
      endChat({ session_id: sessionId });
    } else {
      setSessionId(null);
      setTypedIds(new Set());
      firstMessageSent.current = false;
      queryClient.setQueryData(messagesKey, []);
    }
    onSave('stop_button');
  }, [
    endChat,
    messages,
    messagesKey,
    onPressStopChat,
    onSave,
    queryClient,
    type,
    sessionId,
  ]);

  const [chatMessage, setChatMessage] = useState('');

  const scrollToEnd = useCallback((animated = true) => {
    setTimeout(() => {
      chatListRef.current?.scrollToEnd({ animated });
    }, 100);
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      scrollToEnd();
    }
  }, [messages, scrollToEnd]);

  const chatListRef = useRef<FlashListRef<MatchMakerChatListItem>>(null);
  const headerView = hideHeader ? null : (
    <View style={styles.headerView}>
      <View style={styles.headerTitleWrap}>
        <StyledText style={styles.headerTitle} variant="c1-m">
          Quick things to know:
        </StyledText>
        <Pressable onPress={onPressCloseHeader}>
          <CrossIcon color={colors.divider.dividerGreenDiv} size={16} />
        </Pressable>
      </View>
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LanguageIcon color={colors.typography.typoSecondary} size={14} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Riya responds in English but she understands any language you type.`}
        </StyledText>
      </View>
      <View style={styles.divider} />
      <View style={styles.footerInfoWrap}>
        <View style={styles.footerIconWrap}>
          <LockIcon color={colors.typography.typoSecondary} size={12} />
        </View>
        <StyledText style={styles.footerText} variant="b2">
          {`Chat data stay private.`}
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

  const progress = useSharedValue(0);
  useEffect(() => {
    if (showAnalyse) {
      progress.value = 0;
      progress.value = withTiming(100, { duration: 2000 });
    }
  }, [showAnalyse, progress]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const analysingPreferenceView = () => (
    <Animated.View
      entering={FadeIn}
      exiting={FadeOut}
      layout={LinearTransition}
      style={styles.analysingPreferenceView}
    >
      <StyledText style={{ color: colors.common.white }} variant="b2-m">
        Chat ended. Riya is analysing your preferences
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
    </Animated.View>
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
              isAnalysing={showAnalyse}
              isLast={shouldAnimate}
              message={message}
              onFinished={() => {
                setTypedIds((prev) => new Set(prev).add(id));
                if (isLast) {
                  scrollToEnd();
                }
              }}
            />
          </View>
        </View>
      );
    },
    [messages.length, typedIds, scrollToEnd, showAnalyse]
  );

  const onPressSend = (text?: string | unknown) => {
    const messageToSend = typeof text === 'string' ? text : chatMessage;
    if (!messageToSend.trim() || !sessionId || delayedIsSending) return;
    if (!firstMessageSent.current) {
      onFirstMessage?.();
      firstMessageSent.current = true;
    }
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

    // Keyboard.dismiss();
    sendTurn({
      session_id: sessionId as string,
      text: messageToSend,
    });
  };

  const handleChangeChatMessage = useCallback((text: string) => {
    setChatMessage(text);
  }, []);

  return (
    <ReplyProvider>
      <ScreenFrame
        colors={['#071F31', '#06131E']}
        screenName="match-maker-chat"
      >
        <View style={styles.wrapper}>
          <KeyboardAdjustableFrame keyboardGap={8}>
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            <View style={[styles.header, headerWrapper]}>
              <View style={styles.headerWrapper}>
                <Pressable
                  style={styles.closeButton}
                  onPress={() => onPressEndCall(false)}
                >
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
                maintainVisibleContentPosition={{
                  autoscrollToBottomThreshold: 0,
                }}
              />
            </View>
            <View style={[styles.chatInputWrapper, { paddingBottom: bottom }]}>
              <Show
                when={showAnalyse}
                fallback={
                  <View style={styles.footer}>
                    <ChatInputBox
                      ref={textInputRef}
                      placeholder="Write answer"
                      otherRenderedMessageOptions={
                        <Pressable
                          style={styles.sendButton}
                          onPress={onPressSend}
                        >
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
                }
              >
                {analysingPreferenceView()}
              </Show>
              {delayedIsSending ? <View style={styles.overlay} /> : null}
            </View>
          </KeyboardAdjustableFrame>
        </View>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showSuccess}
        >
          <View style={styles.successOverlay}>
            <LinearGradient
              colors={['#071F31', '#06131E']}
              style={styles.bgWrap}
            />
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            {flow === 'onboarding' ? (
              <View style={styles.successContentWrap}>
                <AnimatedLottieView
                  autoPlay
                  loop={false}
                  source={require('@lottie/common/tick-mark.json')}
                  style={styles.successLottie}
                  onAnimationFinish={onAnimationFinish}
                />
                <StyledText style={styles.successText} variant="h2">
                  Riya got your type.
                </StyledText>
              </View>
            ) : (
              <>
                <StyledText style={styles.successText} variant="h2">
                  {`Riya got your type. Searching your match...`}
                </StyledText>
                <AnimatedLottieView
                  autoPlay
                  loop
                  source={require('@lottie/common/voice-search.json')}
                  style={styles.curatingLottie}
                />
              </>
            )}
          </View>
        </Modal>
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

const TypingMessage = ({
  message,
  isAI,
  isLast,
  isAnalysing,
  onFinished,
}: {
  message: string;
  isAI: boolean;
  isLast: boolean;
  isAnalysing?: boolean;
  onFinished?: () => void;
}) => {
  const [displayText, setDisplayText] = useState(isAI && isLast ? '' : message);
  const [isTyping, setIsTyping] = useState(isAI && isLast);

  useEffect(() => {
    if (!isAI || !isLast || isAnalysing) {
      setDisplayText(message);
      setIsTyping(false);
      return;
    }

    if (displayText.length < message.length) {
      setIsTyping(true);
      let index = displayText.length;
      const interval = setInterval(() => {
        setDisplayText(message.substring(0, index + 1));
        index++;
        if (Platform.OS === 'ios' ? index % 5 === 0 : index === 1) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
  }, [message, isAI, isLast, isAnalysing]);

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
        <StyledText style={{ color: colors.common.white }}> ❙</StyledText>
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

export default MatchMakerChatWrapper;
