import type { Props } from './types';
import {
  ScreenFrame,
  StyledText,
  CrossIcon,
  LanguageIcon,
  PauseIcon,
  PlayIcon,
  TickIcon,
} from '@components';
import { View, ActivityIndicator, Pressable, Modal } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState, useEffect } from 'react';
import { useFetchInitData, useSetGenieLanguage } from '@hooks';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { RNDailyTransport } from '@pipecat-ai/react-native-daily-transport';
import { PipecatClient } from '@pipecat-ai/client-js';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { LanguageSelectorModal } from './components';
import Tip from '@components/oasis/Tooltip/Tip';

const BOT_SERVER_URL = `https://drogon.schmooze.tech/ai-voice/v1/bot/start_bot`;

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const { flow, type } = route.params;
  console.log('flow', flow);

  const introAnim = useSharedValue(0);

  useEffect(() => {
    introAnim.value = withDelay(2000, withTiming(1, { duration: 1000 }));
  }, [introAnim]);

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - introAnim.value) * -100 }],
    opacity: introAnim.value,
  }));

  const animatedBottomStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - introAnim.value) * 100 }],
    opacity: introAnim.value,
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

  useEffect(() => {
    const pcClient = new PipecatClient({
      // @ts-expect-error - type mismatch between client-js and daily-transport
      transport: new RNDailyTransport(),
      enableMic: true,
      enableCam: false,
    });

    pcClient.on('botStartedSpeaking', () => {
      setSessionStatus('speaking');
    });

    pcClient.on('botStoppedSpeaking', () => {
      setSessionStatus('listening');
    });

    pcClient.on('userStartedSpeaking', () => {
      setSessionStatus('listening');
      setBotMessage('Riya is listening...');
    });

    pcClient.on('userStoppedSpeaking', () => {
      setBotMessage('Riya is getting ready to speak...');
    });

    pcClient.on('error', (error) => {
      console.error('Pipecat error:', error);
      setSessionStatus('idle');
    });

    pipecatClientRef.current = pcClient;
    return () => {
      pcClient.disconnect();
    };
  }, []);

  const startCall = async () => {
    if (!pipecatClientRef.current) return;
    try {
      setSessionStatus('connecting');
      await pipecatClientRef.current.startBotAndConnect({
        endpoint: BOT_SERVER_URL,
      });
    } catch (error) {
      console.error('Failed to connect to Pipecat:', error);
      setSessionStatus('idle');
    }
  };

  const endCall = async () => {
    if (!pipecatClientRef.current) return;
    await pipecatClientRef.current.disconnect();
    setSessionStatus('idle');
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

  const onPressSkip = () => {
    navigation.navigate('NotificationPermission', { showProgress: true });
  };
  const onPressLanguage = () => {
    setShowLanguageSelectionModal(true);
  };

  const onPressClose = () => {
    navigation.navigate('NotificationPermission', { showProgress: true });
  };

  const onToggleMic = () => {
    if (sessionStatus === 'idle' || sessionStatus === 'paused') {
      startCall();
    } else {
      endCall();
      setSessionStatus('paused');
    }
  };

  const onSave = () => {
    navigation.navigate('NotificationPermission', { showProgress: true });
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
          <Pressable style={styles.headerIcon} onPress={onPressClose}>
            <CrossIcon color={colors.common.white} size={18} />
          </Pressable>
          <Pressable style={styles.headerIcon} onPress={onPressLanguage}>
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
              <View style={styles.contentInsideWrap}>
                <StyledText style={styles.title} variant="h2">
                  {type === 'match_maker'
                    ? `Talk to Riya. She’ll figure out your perfect match.`
                    : `Have anything to share? Tell me about yourself .`}
                </StyledText>
                <View style={styles.avatarContainer}>
                  <AnimatedLottieView
                    ref={lottieRef}
                    loop
                    cacheComposition={false}
                    style={styles.avatar}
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
                    <View style={styles.statusContainer}>
                      {sessionStatus === 'idle' && (
                        <StyledText style={styles.statusText} variant="b2-m">
                          Waiting to hear from you !
                        </StyledText>
                      )}
                      {sessionStatus === 'connecting' && (
                        <ActivityIndicator color={colors.common.white} />
                      )}
                      {sessionStatus === 'speaking' && (
                        <StyledText style={styles.statusText} variant="b2-m">
                          Hey! So tell me — what’s one thing that instantly
                          makes you click with someone?
                        </StyledText>
                      )}
                      {sessionStatus === 'listening' && (
                        <StyledText style={styles.statusText} variant="b2-m">
                          {botMessage}
                        </StyledText>
                      )}
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.micButton}>
                {sessionStatus === 'paused' ? (
                  <View style={styles.pausedControls}>
                    <Pressable
                      style={styles.resumeButton}
                      onPress={onToggleMic}
                    >
                      <View style={styles.resumeIconInner}>
                        <PlayIcon color={colors.primary.yaleBlue} size={24} />
                      </View>
                      <StyledText style={styles.micLabel} variant="b2">
                        Play
                      </StyledText>
                    </Pressable>
                    <Pressable style={styles.saveButton} onPress={onSave}>
                      <View style={styles.saveIconInner}>
                        <TickIcon color={colors.primary.yaleBlue} size={24} />
                      </View>
                      <StyledText style={styles.micLabel} variant="b2">
                        Save
                      </StyledText>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable style={styles.micAction} onPress={onToggleMic}>
                    <View style={styles.micIconInner}>
                      {sessionStatus === 'idle' ? (
                        <FastImage
                          source={require('@images/common/microphone.webp')}
                          style={styles.micIcon}
                        />
                      ) : (
                        <PauseIcon color={colors.primary.yaleBlue} size={24} />
                      )}
                    </View>
                    <StyledText style={styles.micLabel} variant="b2">
                      {sessionStatus === 'idle'
                        ? `Tap mic️ to talk`
                        : `Done? Click to pause & save`}
                    </StyledText>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        </View>
      </View>
      <Animated.View style={[styles.bottomContainer, animatedBottomStyle]}>
        <Pressable style={styles.skipButton} onPress={onPressSkip}>
          <StyledText style={styles.skipText} variant="h4">
            Skip
          </StyledText>
        </Pressable>
      </Animated.View>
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
          onLanguageListChage={setSelectedLanguages}
          onLangugageSave={onLangugageSave}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default VoiceInputScreen;
