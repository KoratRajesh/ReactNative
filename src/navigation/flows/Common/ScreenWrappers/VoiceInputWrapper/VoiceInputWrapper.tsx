import {
  ScreenFrame,
  StyledText,
  CrossIcon,
  LanguageIcon,
  PauseIcon,
  PlayIcon,
  PrimaryButton,
  StyledGradientText,
} from '@components';
import { View, ActivityIndicator, Pressable, Modal } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { useFetchInitData, useSetGenieLanguage } from '@hooks';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { RNDailyTransport } from '@pipecat-ai/react-native-daily-transport';
import { PipecatClient } from '@pipecat-ai/client-js';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { LanguageSelectorModal, TwoLineStreamingText } from './components';
import Tip from '@components/oasis/Tooltip/Tip';
import type { VoiceInputWrapperProps } from './types';

const BOT_SERVER_URL = `https://drogon.schmooze.tech/ai-voice/v1/bot/start_bot`;
const ANIMATION_DURATION = 500;

const VoiceInputWrapper = ({
  flow,
  type,
  onNavigateNext,
  onClose,
}: VoiceInputWrapperProps) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  console.log('VoiceInput flow:', flow);

  const introAnim = useSharedValue(0);

  useEffect(() => {
    introAnim.value = withDelay(
      2000,
      withTiming(1, { duration: ANIMATION_DURATION })
    );
  }, [introAnim]);

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: introAnim.value,
    transform: [{ translateY: (1 - introAnim.value) * -100 }],
  }));

  const animatedBottomStyle = useAnimatedStyle(() => ({
    opacity: introAnim.value,
    transform: [{ translateY: (1 - introAnim.value) * 100 }],
  }));

  const animatedIntroStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      introAnim.value,
      [0, 0.6],
      [1, 0],
      Extrapolation.CLAMP
    ),
    transform: [{ scale: 1 - introAnim.value * 0.2 }], // 1.0 -> 0.8
  }));

  const animatedActiveStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      introAnim.value,
      [0.4, 0.9],
      [0, 1],
      Extrapolation.CLAMP
    ),
    transform: [{ scale: 0.8 + introAnim.value * 0.2 }], // 0.8 -> 1.0
  }));

  const [sessionStatus, setSessionStatus] = useState<
    'idle' | 'speaking' | 'listening' | 'connecting' | 'paused'
  >('idle');

  const [botMessage, setBotMessage] = useState('Waiting to hear from you !');
  const [showLanguageSelectionModal, setShowLanguageSelectionModal] =
    useState(false);
  const { mutate: setGenieLanguageMutation, isLoading: isSettingLanguage } =
    useSetGenieLanguage();
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    'English',
  ]);

  const pipecatClientRef = useRef<PipecatClient | null>(null);
  const lottieRef = useRef<AnimatedLottieView>(null);

  const { data: languages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });
  const [savePressed, setSavePressed] = useState(false);
  const lastBotTranscriptRef = useRef('');
  const lastSentRef = useRef('');
  const messageQueueRef = useRef<string[]>([]);
  const isAnimatingRef = useRef(false);

  const processQueue = useCallback(() => {
    if (isAnimatingRef.current || messageQueueRef.current.length === 0) {
      return;
    }

    const nextMessage = messageQueueRef.current.shift();
    if (nextMessage) {
      isAnimatingRef.current = true;
      setBotMessage(nextMessage);
    }
  }, []);

  const handleAnimationComplete = useCallback(() => {
    isAnimatingRef.current = false;
    processQueue();
  }, [processQueue]);

  const pcClient = useMemo(
    () =>
      new PipecatClient({
        // @ts-expect-error - type mismatch between client-js and daily-transport
        transport: new RNDailyTransport({
          startVideoOff: true,
        }),
        enableMic: true,
        enableCam: false,
      }),
    []
  );

  useEffect(() => {
    pcClient.on('botStartedSpeaking', () => {
      setSessionStatus('speaking');
    });

    pcClient.on('botOutput', (data) => {
      const text = data.text?.trim();
      if (!text) {
        return;
      }

      if (data.spoken === true) {
        // Add to queue for sequential processing
        // We check against lastSentRef to avoid duplicates from rapid events
        if (text !== lastSentRef.current) {
          lastSentRef.current = text;
          messageQueueRef.current.push(text);
          processQueue();
        }
      } else {
        lastBotTranscriptRef.current = text;
      }
    });

    pcClient.on('botTtsText', (data) => {
      // We only use this for pre-caching to ensure TwoLineStreamingText
      // is ready with the words when botStartedSpeaking triggers.
      const text = data.text?.trim();
      if (text) {
        lastBotTranscriptRef.current = text;
      }
    });

    pcClient.on('botStoppedSpeaking', () => {
      setSessionStatus('listening');
    });

    pcClient.on('userStartedSpeaking', () => {
      setSessionStatus('listening');
      // Clear queue when user starts speaking to show fresh response later
      messageQueueRef.current = [];
      lastSentRef.current = '';
      isAnimatingRef.current = false;
    });

    pcClient.on('userStoppedSpeaking', () => {
      // Keep previous message context
    });

    pcClient.on('error', (error) => {
      console.error('Pipecat error:', error);
      setSessionStatus('idle');
    });

    pipecatClientRef.current = pcClient;
    return () => {
      pcClient.disconnect();
    };
  }, [pcClient, processQueue]);

  const startCall = async () => {
    if (!pipecatClientRef.current) return;
    try {
      setBotMessage('Waiting to hear from you !');
      lastBotTranscriptRef.current = '';
      lastSentRef.current = '';
      messageQueueRef.current = [];
      isAnimatingRef.current = false;
      setSessionStatus('connecting');
      await pipecatClientRef.current.startBotAndConnect({
        endpoint: BOT_SERVER_URL,
      });
    } catch (error) {
      setSessionStatus('idle');
    }
  };

  const endCall = async () => {
    if (!pipecatClientRef.current) return;
    await pipecatClientRef.current.disconnect();
  };

  const onLangugageSave = useCallback(async () => {
    if (selectedLanguages && selectedLanguages.length > 0) {
      setGenieLanguageMutation(
        { languages: selectedLanguages },
        {
          onSuccess: () => {
            setShowLanguageSelectionModal(false);
          },
        }
      );
    }
  }, [selectedLanguages, setGenieLanguageMutation]);

  const navigateToNext = useCallback(() => {
    pcClient.disconnect();
    onNavigateNext();
  }, [onNavigateNext, pcClient]);

  const onPressLanguage = () => {
    setShowLanguageSelectionModal(true);
  };

  const onToggleMic = async () => {
    if (sessionStatus === 'idle') {
      await startCall();
    } else if (sessionStatus === 'paused') {
      // Resume conversation
      try {
        await pcClient.enableMic(true);
        setSessionStatus('listening');
        lottieRef.current?.resume();
      } catch (error) {
        // Fallback if session expired
        await startCall();
      }
    } else {
      // Pause conversation (mute user info + stop bot if possible)
      try {
        setSessionStatus('paused');
        lottieRef.current?.pause();
        await pcClient.enableMic(false);
      } catch (error) {
        await endCall();
        setSessionStatus('paused');
      }
    }
  };

  const onSave = async () => {
    await endCall();
    setSavePressed(true);
  };

  const onPressSkip = navigateToNext;
  const onPressClose = onClose || navigateToNext;

  const renderStatus = () => {
    if (sessionStatus === 'connecting') {
      return <ActivityIndicator color={colors.common.white} />;
    }

    if (sessionStatus === 'speaking' || sessionStatus === 'listening') {
      return (
        <TwoLineStreamingText
          containerStyle={styles.streamingTextContainer}
          delay={330}
          subtitle={botMessage}
          textStyle={styles.statusText}
          onAnimationComplete={handleAnimationComplete}
        />
      );
    }

    const messages = {
      paused: '⏸️ Audio is paused',
      idle: 'Waiting to hear from you !',
    };

    return (
      <StyledText numberOfLines={2} style={styles.statusText} variant="b2-m">
        {messages[sessionStatus] || messages.idle}
      </StyledText>
    );
  };

  return (
    <ScreenFrame screenName="VoiceInput">
      <View style={styles.wrapper}>
        <LinearGradient colors={['#071F31', '#06131E']} style={styles.bgWrap} />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgWrap}
        />
        <Animated.View
          style={[styles.header, wrapperStyle, animatedHeaderStyle]}
        >
          {flow === 'profile' && (
            <Pressable style={styles.headerIcon} onPress={onPressClose}>
              <CrossIcon color={colors.common.white} size={18} />
            </Pressable>
          )}
          <Pressable
            style={[
              styles.headerIcon,
              flow === 'onboarding' && { marginLeft: 'auto' },
            ]}
            onPress={onPressLanguage}
          >
            <LanguageIcon color={colors.common.white} size={18} />
          </Pressable>
        </Animated.View>
        <View style={styles.container}>
          <View style={styles.contentWrap}>
            <LinearGradient
              colors={['rgba(13, 59, 92, 0.4)', 'rgba(13, 59, 92, 0.2)']}
              style={styles.bg1Gradient}
            />
            <View style={styles.contentInside}>
              <LinearGradient
                colors={['rgba(0, 0, 0, 0.8)', 'rgba(4, 17, 27, 0.6)']}
                style={styles.bg2Gradient}
              />
              <View style={{ justifyContent: 'center' }}>
                <Animated.View style={[animatedActiveStyle, { zIndex: 1 }]}>
                  <View style={styles.contentInsideWrap}>
                    <StyledText style={styles.title} variant="h2">
                      {savePressed
                        ? `Riya captured your type`
                        : type === 'match_maker'
                        ? `Talk to Riya. She’ll figure out your perfect match.`
                        : `Have anything to share? Tell me about yourself .`}
                    </StyledText>

                    <View style={styles.avatarContainer}>
                      <AnimatedLottieView
                        ref={lottieRef}
                        loop
                        cacheComposition={false}
                        style={[styles.avatar, { height: 180 }]}
                        autoPlay={
                          sessionStatus === 'speaking' ||
                          sessionStatus === 'listening'
                        }
                        source={
                          sessionStatus === 'speaking'
                            ? require('@lottie/voice-input/riya-is-talking.json')
                            : require('@lottie/voice-input/riya-listening.json')
                        }
                      />
                      <View>
                        <View style={styles.tipWrapper}>
                          <Tip
                            color={colors.primary.blueShadesBlue_0}
                            size={8}
                            tipPosition="up"
                          />
                        </View>
                        {!savePressed && (
                          <View style={styles.statusContainer}>
                            {renderStatus()}
                          </View>
                        )}
                      </View>
                    </View>

                    <View style={styles.micButton}>
                      {sessionStatus === 'paused' ? (
                        <View style={styles.pausedControls}>
                          <View style={styles.pausedState}>
                            <Pressable
                              style={styles.resumeButton}
                              onPress={onToggleMic}
                            >
                              <View style={styles.resumeIconInner}>
                                <PlayIcon
                                  color={colors.background.tidalGreen}
                                  size={24}
                                />
                              </View>
                            </Pressable>
                            <View style={styles.saveButton}>
                              <PrimaryButton
                                label="Save"
                                variant="green"
                                onPress={onSave}
                              />
                            </View>
                          </View>
                          <StyledText style={styles.infoText} variant="b2-m">
                            Click save for Riya to find your ideal match
                          </StyledText>
                        </View>
                      ) : (
                        <Pressable
                          style={styles.micAction}
                          onPress={onToggleMic}
                        >
                          <View style={styles.micIconInner}>
                            {sessionStatus === 'idle' ? (
                              <FastImage
                                source={require('@images/common/microphone.webp')}
                                style={styles.micIcon}
                              />
                            ) : (
                              <PauseIcon
                                color={colors.primary.yaleBlue}
                                size={24}
                              />
                            )}
                          </View>
                          <StyledText style={styles.infoText} variant="b2">
                            {sessionStatus === 'idle'
                              ? 'Tap mic to talk'
                              : 'Done? Click to pause & save'}
                          </StyledText>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </Animated.View>

                <Animated.View
                  pointerEvents={introAnim.value > 0.5 ? 'none' : 'auto'}
                  style={[
                    animatedIntroStyle,
                    {
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      zIndex: 2,
                    },
                  ]}
                >
                  <View style={styles.contentIntroInsideWrap}>
                    <AnimatedLottieView
                      loop
                      cacheComposition={false}
                      style={[styles.avatar, { height: 240 }]}
                      autoPlay={
                        sessionStatus === 'speaking' ||
                        sessionStatus === 'listening'
                      }
                      source={
                        sessionStatus === 'speaking'
                          ? require('@lottie/voice-input/riya-is-talking.json')
                          : require('@lottie/voice-input/riya-listening.json')
                      }
                    />
                    <View style={styles.introInfo}>
                      <StyledText style={styles.introTileText} variant="h1">
                        I’m Riya
                      </StyledText>
                      <StyledGradientText
                        colors={['#E1F5A2', '#8DCFA3']}
                        style={styles.introSubtitleText}
                        variant="h2"
                      >
                        Your personal match maker
                      </StyledGradientText>
                    </View>
                  </View>
                </Animated.View>
              </View>
            </View>
          </View>
        </View>
      </View>
      {flow === 'onboarding' && (
        <Animated.View style={[styles.bottomContainer, animatedBottomStyle]}>
          <Pressable style={styles.skipButton} onPress={onPressSkip}>
            <StyledText style={styles.skipText} variant="h4">
              Skip
            </StyledText>
          </Pressable>
        </Animated.View>
      )}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showLanguageSelectionModal}
      >
        <LanguageSelectorModal
          isSettingLanguage={isSettingLanguage}
          languages={languages}
          selectedLanguages={selectedLanguages}
          onClose={() => setShowLanguageSelectionModal(false)}
          onLanguageListChage={setSelectedLanguages}
          onLangugageSave={onLangugageSave}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default VoiceInputWrapper;
