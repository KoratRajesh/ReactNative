import {
  BottomSheet,
  CrossIcon,
  LanguageIcon,
  LockIcon,
  MicOnIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import BackWithShaft from '@components/oasis/Icon/BackWithShaft';
import { LeftAngleTriangle2 } from '@components/shapes/Triangle/Triangle';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useEndMatchMakerChatMutation,
  useFetchInitData,
  useInitDataMutation,
  useOracleFeedbackMutation,
  useSendMatchMakerTurnMutation,
  useStartMatchMakerChatQuery,
  useUserDetailsQuery,
} from '@hooks';
import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ReplyProvider } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';
import ChatExitConfirmation from '@navigation/flows/PostOnboarding/screens/Home/screens/Meet/components/ChatExitConfirmation';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { useNavigation } from '@react-navigation/native';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import Video, { ResizeMode } from 'react-native-video';
import VoiceMessageBar from './components/VoiceMessageBar';
import styles from './styles';
import { Props } from './types';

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

const leftTriangle = <LeftAngleTriangle2 color={'#213443'} size={12} />;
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

  const [messages, setMessages] = useState<MatchMakerChatListItem[]>([]);
  const initialMessagesCount = useRef(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isEnded, setIsEnded] = useState(false);
  const [typedIds, setTypedIds] = useState(new Set<number>());
  const firstMessageSent = useRef(false);
  const { mutate: endChat } = useEndMatchMakerChatMutation({
    onSuccess: () => {
      setSessionId(null);
      setTypedIds(new Set());
      firstMessageSent.current = false;
    },
  });

  const startMatchMakerQuery = useStartMatchMakerChatQuery({
    interview_type: type,
    meeting_from_flow: flow,
    enabled: !!type && !sessionId && !isEnded && !showAnalyse && !showSuccess,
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
      setMessages((prev) => (prev.length === 0 ? [botMsg] : prev));
    }
  }, [startData, sessionId]);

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
        setMessages((prev) => [
          ...prev.filter((m) => m.type !== 'THINKING'),
          botMsg,
        ]);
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

  const [showChatExitSheet, setShowChatExitSheet] = useState(false);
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
      setShowChatExitSheet(true);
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
    setShowChatExitSheet(false);
  };

  const onSave = useCallback(
    async (chat_ended_by: string) => {
      const chat_count = messages.length;
      const user_chat_count = messages.filter((m) => m.type === 'USER').length;
      setIsEnded(true);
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
            setMessages([]);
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
            setMessages([]);
            setSessionId(null);
            firstMessageSent.current = false;
          }, 5000);
        }
      }, 2000);
    },
    [flow, messages, onSuccess, sessionId]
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
    setShowChatExitSheet(false);
    const chat_count = messages.length;
    const user_chat_count = messages.filter((m) => m.type === 'USER').length;
    const properties = {
      chat_count,
      user_chat_count,
      chat_close_action: closeActionRef.current,
    };
    allowGoBackRef.current = true;
    onPressStopChat?.(properties);
    setIsEnded(true);
    if (sessionId) {
      endChat({ session_id: sessionId });
    } else {
      setSessionId(null);
      setTypedIds(new Set());
      firstMessageSent.current = false;
    }
    onSave('stop_button');
  }, [endChat, messages, onPressStopChat, onSave, sessionId]);

  const [chatMessage, setChatMessage] = useState('');
  const [showVoiceBar, setShowVoiceBar] = useState(false);
  const [voiceBarMounted, setVoiceBarMounted] = useState(false);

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
          Things to know:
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

  // ── Voice / chat input cross-fade ──────────────────────────────────────────

  const voiceBarOpacity = useSharedValue(0);
  const voiceBarY = useSharedValue(14);
  const chatInputOpacity = useSharedValue(1);
  const chatInputY = useSharedValue(0);

  useEffect(() => {
    if (showVoiceBar) {
      chatInputOpacity.value = 0;
      chatInputY.value = -8;
      voiceBarOpacity.value = 0;
      voiceBarY.value = 14;
      setVoiceBarMounted(true);
      voiceBarOpacity.value = withTiming(1, { duration: 220 });
      voiceBarY.value = withTiming(0, { duration: 220 });
    } else {
      chatInputOpacity.value = withTiming(1, { duration: 220 });
      chatInputY.value = withTiming(0, { duration: 220 });
      voiceBarOpacity.value = withTiming(0, { duration: 180 }, () => {
        runOnJS(setVoiceBarMounted)(false);
      });
      voiceBarY.value = withTiming(10, { duration: 180 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showVoiceBar]);

  const voiceBarAnimStyle = useAnimatedStyle(() => ({
    opacity: voiceBarOpacity.value,
    transform: [{ translateY: voiceBarY.value }],
  }));

  const chatInputAnimStyle = useAnimatedStyle(() => ({
    opacity: chatInputOpacity.value,
    transform: [{ translateY: chatInputY.value }],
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

    setMessages((prev) => [...prev, userMsg, thinkingMsg]);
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
  const { mutate: updateOracleFeedbackMutation, isLoading: isFeedbackLoading } =
    useOracleFeedbackMutation({
      onSuccess: () => {
        Toast.show({
          type: 'successToast',
          text1: 'Feedback submitted!',
          text2: 'Thanks for helping us improve',
        });
      },
    });
  const feedbackSheetRef = useRef<BottomSheetRef>(null);
  const endChatAfterFeedbackRef = useRef(false);
  const onSubmitFeedback = useCallback(
    (feedback: string) => {
      if (isFeedbackLoading) return;
      feedbackSheetRef.current?.dismiss();
      updateOracleFeedbackMutation({
        payload: {
          feedback_text: feedback.trim(),
        },
      });
      if (endChatAfterFeedbackRef.current) {
        endChatAfterFeedbackRef.current = false;
        onPressSaveMyResponses();
      }
    },
    [isFeedbackLoading, onPressSaveMyResponses, updateOracleFeedbackMutation]
  );
  return (
    <ReplyProvider>
      <ScreenFrame
        colors={['#071F31', '#06131E']}
        screenName="match-maker-chat"
      >
        <View style={styles.wrapper}>
          <Video
            disableFocus
            muted
            repeat
            ignoreSilentSwitch="ignore"
            paused={false}
            resizeMode={ResizeMode.COVER}
            source={require('@assets/videos/match-maker-background.mp4')}
            style={StyleSheet.absoluteFillObject}
          />
          <KeyboardAdjustableFrame
            keyboardGap={8}
            style={{ backgroundColor: colors.common.darkBackground_90 }}
          >
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            <View style={[styles.header, headerWrapper]}>
              <View style={styles.headerWrapper}>
                <Pressable
                  style={styles.headerIcon}
                  onPress={() => {
                    onPressEndCall(false);
                  }}
                >
                  <BackWithShaft color={colors.common.white} size={16} />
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
                    {voiceBarMounted ? (
                      <Animated.View
                        style={[StyleSheet.absoluteFill, voiceBarAnimStyle]}
                      >
                        <VoiceMessageBar
                          onDelete={() => setShowVoiceBar(false)}
                          onSendSuccess={(url) => {
                            console.log('Audio uploaded to AWS:', url);
                            setShowVoiceBar(false);
                          }}
                        />
                      </Animated.View>
                    ) : null}
                    <Animated.View
                      pointerEvents={showVoiceBar ? 'none' : 'auto'}
                      style={[
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: dimensions[3],
                          width: '100%',
                        },
                        chatInputAnimStyle,
                      ]}
                    >
                      <ChatInputBox
                        ref={textInputRef}
                        placeholder="Write answer"
                        onChangeText={handleChangeChatMessage}
                        onSend={onPressSend}
                      />
                      <Pressable
                        hitSlop={8}
                        style={styles.sendButton}
                        onPress={() => {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Medium
                          );
                          setShowVoiceBar(true);
                        }}
                      >
                        <MicOnIcon color={colors.common.white} size={26} />
                      </Pressable>
                    </Animated.View>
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
        <ChatExitConfirmation
          isVisible={showChatExitSheet}
          secondayCtaPressed={onPressSaveMyResponses}
          primaryCtaPressed={() => {
            setShowChatExitSheet(false);
            onPressSaveMyResponses();
          }}
          onClose={onPressKeepTalking}
          onTechnicalIssuePressed={() => {
            endChatAfterFeedbackRef.current = true;
            feedbackSheetRef.current?.present();
          }}
        />
        <BottomSheet ref={feedbackSheetRef}>
          <PIAccuracyFeedbackSheet
            baseButtonLabel="Send feedback"
            isLoading={isFeedbackLoading}
            placeholder="Help us improve"
            showSubtitle={false}
            title="Share your feedback"
            titleVariant={'h4'}
            onSubmit={onSubmitFeedback}
          />
        </BottomSheet>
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
