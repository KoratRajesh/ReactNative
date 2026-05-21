import * as Haptics from 'expo-haptics';

import {
  BottomSheet,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  ChatIcon,
  Divider,
  LanguageIcon,
  LockIcon,
  MicOffIcon,
  PhoneIcon,
  PrimaryButton,
  ReloadIcon,
  ScreenFrame,
  StyledGradientText,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useMatchMakerPreferencesQuery,
  useUpdateMatchMakerPreferencesMutation,
} from '@hooks/ai-voice';
import { AnalyticsManager, EventEnum } from '@managers';
import { StorageKeys, primitiveStorage } from '@storage';
import { AxiosHeaders, AxiosRequestConfig } from 'axios';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  LinearTransition,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Video, { ResizeMode } from 'react-native-video';
import CallDisconnectReasonBottomSheet from '../../../PostOnboarding/screens/Home/screens/Meet/components/CallDisconnectReasonBottomSheet';
import { LanguageSelectorModal, TwoLineStreamingText } from './components';

import { fetchRefreshToken } from '@api/utils/ApiClient';
import getClientSignature from '@api/utils/getClientSignature';
import getCommonHeaders from '@api/utils/getCommonHeaders';
import BackWithShaft from '@components/oasis/Icon/BackWithShaft';
import SpeakerIcon from '@components/oasis/Icon/Speaker';
import { CallIcon } from '@components/oasis/Icon/utils';
import FastImage from '@d11/react-native-fast-image';
import { useOracleFeedbackMutation } from '@hooks';
import { useSound } from '@hooks/useSound';
import { PIAccuracyFeedbackSheet } from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { PipecatClient } from '@pipecat-ai/client-js';
import { RNDailyTransport } from '@pipecat-ai/react-native-daily-transport';
import NetInfo from '@react-native-community/netinfo';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CryptoJS from 'crypto-js';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import styles from './styles';
import type { VoiceInputWrapperProps } from './types';
const sounds = {
  ringingSound: require('@assets/sounds/Ringing.mp3'),
  connectedSound: require('@assets/sounds/call_connected.mp3'),
  disconnectedSound: require('@assets/sounds/call_disconnected.mp3'),
};

const BOT_SERVER_URL = `https://drogon.schmooze.tech/ai-voice/v1/bot/`;
const ANIMATION_DURATION = 500;
const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

// ── Riya Thinking Layer Constants ──────────────────────────────────────────
const THINKING_MESSAGES = {
  acknowledgment: [
    'Riya heard you...',
    'Ooh, interesting...',
    'Riya is taking notes...',
  ],
  curious: [
    'Riya is curious about something...',
    'Riya has a follow-up...',
    'Riya wants to dig deeper...',
    "One more thing on Riya's mind...",
    'Riya is connecting the dots...',
    'Riya is onto something...',
    "Something caught Riya's attention...",
    'Riya noticed a pattern...',
  ],
  working: [
    'Riya is mapping your type...',
    'Piecing your type together...',
    'Your match is getting clearer...',
    'Riya is narrowing it down...',
    'Getting a better picture...',
    'Riya is putting it together...',
    'Your type is taking shape...',
    'Riya is refining the picture...',
    'Almost got it...',
    'Riya is reading between the lines...',
    'Riya is picking up on something...',
    'The picture is forming...',
    'Riya is figuring you out...',
    'Riya is zeroing in...',
  ],
  warm: [
    'Riya is really listening...',
    'Riya gets it...',
    'Riya loves this so far...',
    'Riya is finding the right question...',
  ],
} as const;

const ALL_MESSAGES = Array.from(
  new Set(Object.values(THINKING_MESSAGES).flat())
);
// ───────────────────────────────────────────────────────────────────────────

const ensureFreshAuthToken = async (): Promise<string> => {
  const authToken = primitiveStorage.getString(StorageKeys.AuthToken) || '';
  const authTokenExpiryTime = primitiveStorage.getNumber(
    StorageKeys.AuthTokenExpiryTime
  );
  const refreshToken =
    primitiveStorage.getString(StorageKeys.RefreshToken) || '';

  if (
    authToken &&
    authTokenExpiryTime &&
    Date.now() > authTokenExpiryTime - TOKEN_REFRESH_BUFFER_MS
  ) {
    const response = await fetchRefreshToken(authToken, refreshToken);
    return response.authToken;
  }

  return authToken;
};

const CallTimer = memo(
  ({ startTimeRef }: { startTimeRef: React.RefObject<number | null> }) => {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
      const id = setInterval(() => {
        setElapsed(
          startTimeRef.current
            ? Math.floor((Date.now() - startTimeRef.current) / 1000)
            : 0
        );
      }, 1000);
      return () => clearInterval(id);
    }, [startTimeRef]);

    const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const ss = String(elapsed % 60).padStart(2, '0');

    return (
      <StyledText
        style={{ color: colors.common.white, marginTop: 8 }}
        variant="b2"
      >
        {`${mm}:${ss}`}
      </StyledText>
    );
  }
);

const VoiceInputWrapper = ({
  flow,
  type,
  onSuccess,
  onClose,
  onTapToSpeak,
  onMicrophoneAccess,
  onEndPress,
  onPressStopCall,
  onStopContinueCall,
  onError,
  isResume = false,
  startAutomatically = false,
  onIntroFinished,
  onTalkToRiyaPress,
  onPressChat,
}: VoiceInputWrapperProps) => {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const [showCallDisconnectSheet, setShowCallDisconnectSheet] = useState(false);
  const { data: preferences, isFetched: isPreferencesFetched } =
    useMatchMakerPreferencesQuery();

  const introAnim = useSharedValue(0);
  const [isIntroFinished, setIsIntroFinished] = useState(false);
  const button1Title = 'Chat';
  const button2Title = 'Talk';

  const onPressTalkToRiya = () => {
    if (!preferences?.language) {
      setShowLanguageSelectionModal(true);
      return;
    }
    onTalkToRiyaPress?.({ selected_cta: button2Title });
    introAnim.value = withTiming(1, { duration: ANIMATION_DURATION });
    setTimeout(() => {
      setIsIntroFinished(true);
      onToggleMic();
      onIntroFinished?.();
    }, ANIMATION_DURATION);
  };

  const isForOnboardingIdealMatch =
    flow === 'onboarding' && type === 'ideal_match';
  useEffect(() => {
    if (flow === 'profile') {
      setIsIntroFinished(true);
      introAnim.value = withTiming(1, { duration: 200 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow, type]);

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  const animatedBottomStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      introAnim.value,
      [0.8, 1],
      [0, 1],
      Extrapolation.CLAMP
    ),
    transform: [{ translateY: (1 - introAnim.value) * 40 }],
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

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: 0 }],
  }));

  const animatedTopSpacerStyle = useAnimatedStyle(() => ({
    flex: 1 - introAnim.value,
    height: introAnim.value * 100,
  }));

  const [sessionStatus, setSessionStatus] = useState<
    'idle' | 'speaking' | 'listening' | 'connecting' | 'thinking'
  >('idle');

  const [isInternetReachable, setIsInternetReachable] = useState(true);
  const { play, stop } = useSound({
    enabled: isInternetReachable,
  });

  const playRef = useRef(play);
  const stopRef = useRef(stop);
  useEffect(() => {
    playRef.current = play;
    stopRef.current = stop;
  }, [play, stop]);

  useEffect(() => {
    const internetListener = NetInfo.addEventListener((state) => {
      if (state.isInternetReachable === false) {
        setIsInternetReachable(false);
      } else {
        setIsInternetReachable(true);
      }
    });
    return internetListener;
  }, []);

  // ── Riya Thinking Layer ──────────────────────────────────────────────────
  const turnCountRef = useRef(0);
  const shownThinkingMsgsRef = useRef<Set<string>>(new Set());
  const [thinkingMessage, setThinkingMessage] = useState('');

  const pickThinkingMessage = useCallback((turn: number): string => {
    // Build candidate pool based on turn
    let pool: readonly string[];
    if (turn <= 1) {
      pool = [
        ...THINKING_MESSAGES.acknowledgment,
        ...THINKING_MESSAGES.curious,
      ];
    } else if (turn <= 3) {
      pool = [...THINKING_MESSAGES.curious, ...THINKING_MESSAGES.working];
    } else if (turn <= 4) {
      pool = [...THINKING_MESSAGES.working, ...THINKING_MESSAGES.warm];
    } else {
      pool = THINKING_MESSAGES.working;
    }

    // Default fallback in the extremely unlikely event pool is empty
    if (pool.length === 0) {
      pool = ALL_MESSAGES;
    }

    // filter out already-shown messages from the current turn-based pool
    const unseenInPool = pool.filter(
      (m) => !shownThinkingMsgsRef.current.has(m)
    );

    let picked: string;
    if (unseenInPool.length > 0) {
      // Pick randomly from the preferred pool's unseen messages
      picked = unseenInPool[Math.floor(Math.random() * unseenInPool.length)];
    } else {
      // If preferred pool is dry, look at EVERYTHING unseen across all categories
      const globalUnseen = ALL_MESSAGES.filter(
        (m) => !shownThinkingMsgsRef.current.has(m)
      );

      if (globalUnseen.length > 0) {
        picked = globalUnseen[Math.floor(Math.random() * globalUnseen.length)];
      } else {
        // Entire library exhausted! Reset and pick from turn pool
        shownThinkingMsgsRef.current.clear();
        picked = pool[Math.floor(Math.random() * pool.length)];
      }
    }

    shownThinkingMsgsRef.current.add(picked);
    return picked;
  }, []);

  const pickThinkingMessageRef = useRef(pickThinkingMessage);
  // ─────────────────────────────────────────────────────────────────────────

  const [botMessage, setBotMessage] = useState('Waiting to hear from you !');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const isMountedRef = useRef(true);
  const hasNavigatedRef = useRef(false);
  const callStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [showLanguageSelectionModal, setShowLanguageSelectionModal] =
    useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    preferences?.language ?? 'English'
  );

  const { mutate: updatePreferences, isPending: isSettingLanguage } =
    useUpdateMatchMakerPreferencesMutation({
      onSuccess: () => setShowLanguageSelectionModal(false),
    });

  const startCallWithLanguage = (language: string) => {
    if (language !== selectedLanguage) {
      setSelectedLanguage(language);
    }
    updatePreferences({ language });
    setShowLanguageSelectionModal(false);
    onTalkToRiyaPress?.({ selected_cta: button2Title });
    introAnim.value = withTiming(1, { duration: ANIMATION_DURATION });
    setTimeout(() => {
      setIsIntroFinished(true);
      onToggleMicRef.current();
      onIntroFinished?.();
    }, ANIMATION_DURATION);
  };

  const onLanguageSave = () => {
    startCallWithLanguage(selectedLanguage);
  };

  const pipecatClientRef = useRef<PipecatClient | null>(null);
  // Accumulates botTtsText tokens for token-based TTS fallback.
  const pendingTextRef = useRef('');
  // True while the bot's audio track is active.
  const isSpeakingRef = useRef(false);
  // True once botOutput has taken over display (blocks botTtsText from competing).
  const hasTtsTextRef = useRef(false);

  const handleAnimationComplete = useCallback(() => {
    // No queue to drain — next text arrives via botStartedSpeaking.
  }, []);

  const [connected, setConnected] = useState(false);

  // Android defaults to earpiece for in-call audio; force loudspeaker on connect
  useEffect(() => {
    if (connected && Platform.OS === 'android') {
      Audio.setAudioModeAsync({
        playThroughEarpieceAndroid: !isSpeakerOn,
      }).catch(console.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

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

  useFocusEffect(
    useCallback(() => {
      hasNavigatedRef.current = false;
      const onBackPress = () => {
        if (flow === 'profile') {
          return true;
        }
        const duration = callStartTimeRef.current
          ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
          : 0;
        if (duration > 0) {
          onSuccess?.({
            call_duration: duration,
            session_id: sessionId.current,
            call_ended_by: 'back_button',
          });
        }
        hasNavigatedRef.current = true;
        pcClient.disconnect();
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => {
        hasNavigatedRef.current = true;
        subscription.remove();
        pcClient.disconnect();
      };
    }, [flow, onSuccess, pcClient])
  );
  const sessionId = useRef('');

  const reconnectCall = useCallback(async () => {
    if (!pipecatClientRef.current || !isMountedRef.current) {
      console.warn('Pipecat client not initialized or unmounted');
      return;
    }
    try {
      setBotMessage('Waiting to hear from you !');
      pendingTextRef.current = '';
      isSpeakingRef.current = false;
      hasTtsTextRef.current = false;
      setSessionStatus('connecting');
      playRef.current(sounds.ringingSound);

      const authToken = await ensureFreshAuthToken();
      const apiPath = BOT_SERVER_URL + 'start_bot';
      const requestBody = {
        interview_type: type,
        session_id: sessionId.current,
        resume: isResume,
        meeting_from_flow:
          flow === 'onboarding' ? 'onboarding' : 'matchmaker_tab',
        language: selectedLanguage,
      };

      const requestConfig: AxiosRequestConfig = {
        url: apiPath,
        method: 'POST',
        data: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
        } as unknown as AxiosHeaders,
      };
      console.log('=====>>>', JSON.stringify(requestConfig));

      const commonHeaders = await getCommonHeaders();
      const date = Date.now();
      const requestSignature = createRequestSignature(requestConfig, date);
      const clientSignature = getClientSignature(date, requestSignature);

      const headers = {
        Accept: 'application/json',
        ...commonHeaders,
        ClientSignature: clientSignature,
        Authorization: authToken || '',
      };
      await pipecatClientRef.current.initDevices();
      if (!isMountedRef.current || hasNavigatedRef.current) return;

      const data = (await pipecatClientRef.current.startBot({
        endpoint: BOT_SERVER_URL + 'start_bot',
        headers: new Headers(headers),
        requestData: requestBody,
      })) as {
        session_id: string;
        room_url: string;
        token: string;
        status: string;
        interview_type: string;
        resumed_topics: string[];
      };
      sessionId.current = data.session_id;
      console.log('=====>>> data', JSON.stringify(data));

      await pipecatClientRef.current.connect(data);

      setIsMuted(false);
    } catch (error) {
      if (isMountedRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError?.((error as any)?.message || 'Failed to start call');
        setSessionStatus('idle');
      }
    }
  }, [type, isResume, flow, selectedLanguage, onError]);

  const endCall = useCallback(async () => {
    if (!pipecatClientRef.current) return;
    await pipecatClientRef.current.disconnect();
  }, []);

  const reconnecting = useRef(false);

  const onSave = useCallback(
    async (call_ended_by: string) => {
      const duration = callStartTimeRef.current
        ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
        : 0;
      await endCall();
      setShowSuccess(true);
      if (flow === 'onboarding') {
        setTimeout(() => {
          onSuccess?.({
            call_duration: duration,
            session_id: sessionId.current,
            call_ended_by,
          });
          setShowSuccess(false);
        }, 700);
      } else {
        setTimeout(() => {
          setShowSuccess(false);
          onSuccess?.({
            call_duration: duration,
            session_id: sessionId.current,
            call_ended_by,
          });
        }, 5000);
      }
    },
    [endCall, flow, onSuccess]
  );

  // Stable refs so the listener useEffect below only runs once and never stacks duplicate handlers.
  const reconnectCallRef = useRef(reconnectCall);
  reconnectCallRef.current = reconnectCall;
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    const onBotTtsText = (data: { text?: string }) => {
      // Fallback for token-based TTS that doesn't emit botOutput.
      // Skipped when botOutput{spoken:false} has already populated the display.
      if (hasTtsTextRef.current) return;
      const text = data.text?.trim();
      if (!text) return;
      pendingTextRef.current += (pendingTextRef.current ? ' ' : '') + text;
      if (isSpeakingRef.current) {
        setBotMessage(pendingTextRef.current);
      }
    };

    const onBotStartedSpeaking = () => {
      turnCountRef.current += 1;
      isSpeakingRef.current = true;
      setSessionStatus('speaking');
    };

    const onBotOutput = (data: unknown) => {
      const outputData = data as { text?: string; spoken?: boolean };
      const text = outputData.text?.trim();
      if (!text || !isSpeakingRef.current) return;

      if (outputData.spoken === false) {
        // Accumulate sentences as TTS generates them and update display.
        hasTtsTextRef.current = true;
        pendingTextRef.current += (pendingTextRef.current ? ' ' : '') + text;
        setBotMessage(pendingTextRef.current);
      }
      // spoken:true is ignored — spoken:false already handled display.
    };

    const onBotStoppedSpeaking = () => {
      isSpeakingRef.current = false;
      hasTtsTextRef.current = false;
      pendingTextRef.current = '';
      setTimeout(() => {
        setSessionStatus('listening');
      }, 1000);
    };

    const onUserStartedSpeaking = () => {
      isSpeakingRef.current = false;
      hasTtsTextRef.current = false;
      pendingTextRef.current = '';
      setSessionStatus('listening');
    };

    const onUserStoppedSpeaking = () => {
      const msg = pickThinkingMessageRef.current(turnCountRef.current);
      setThinkingMessage(msg);
      setSessionStatus('thinking');
    };

    const onBotDisconnected = async () => {
      console.log('Bot disconnected');
      if (reconnecting.current) return;
      reconnecting.current = true;
      await pipecatClientRef.current?.disconnect();
      await reconnectCallRef.current();
      reconnecting.current = false;
    };

    const onServerMessage = (message: unknown) => {
      console.log('Server message:', message);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((message as any)?.type === 'call_concluded') {
        onSaveRef.current('call_concluded');
      }
    };

    const onConnected = () => {
      console.log('>>connected');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setConnected(true);
      if (sessionId.current) {
        stopRef.current().then(() => {
          playRef.current(sounds.connectedSound);
        });
      }
      if (!callStartTimeRef.current) {
        callStartTimeRef.current = Date.now();
      }
    };

    const onDisconnected = () => {
      if (sessionId.current) {
        stopRef.current().then(() => {
          playRef.current(sounds.disconnectedSound);
        });
      }
      setConnected(false);
    };

    const onError = async (error: { data?: unknown }) => {
      console.error('Pipecat error:', error);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerCall,
        eventName: 'Error Appeared',
        properties: {
          error: JSON.stringify(error),
        },
      });
      if (
        (error.data as { error?: string })?.error
          ?.toLowerCase()
          .includes('sarvam')
      ) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchMakerCall,
          eventName: 'Restarting due to sarvam error',
        });
        if (reconnecting.current) return;
        reconnecting.current = true;
        await pipecatClientRef.current?.disconnect();
        await reconnectCallRef.current();
        reconnecting.current = false;
        return;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onErrorRef.current?.(
        (error.data as { error?: string })?.error || 'Unknown error'
      );
      setSessionStatus('idle');
      setConnected(false);
    };

    pcClient.on('botTtsText', onBotTtsText);
    pcClient.on('botStartedSpeaking', onBotStartedSpeaking);
    pcClient.on('botOutput', onBotOutput);
    pcClient.on('botStoppedSpeaking', onBotStoppedSpeaking);
    pcClient.on('userStartedSpeaking', onUserStartedSpeaking);
    pcClient.on('userStoppedSpeaking', onUserStoppedSpeaking);
    pcClient.on('botDisconnected', onBotDisconnected);
    pcClient.on('serverMessage', onServerMessage);
    pcClient.on('connected', onConnected);
    pcClient.on('disconnected', onDisconnected);
    pcClient.on('error', onError);

    pipecatClientRef.current = pcClient;
    return () => {
      pcClient.off('botTtsText', onBotTtsText);
      pcClient.off('botStartedSpeaking', onBotStartedSpeaking);
      pcClient.off('botOutput', onBotOutput);
      pcClient.off('botStoppedSpeaking', onBotStoppedSpeaking);
      pcClient.off('userStartedSpeaking', onUserStartedSpeaking);
      pcClient.off('userStoppedSpeaking', onUserStoppedSpeaking);
      pcClient.off('botDisconnected', onBotDisconnected);
      pcClient.off('serverMessage', onServerMessage);
      pcClient.off('connected', onConnected);
      pcClient.off('disconnected', onDisconnected);
      pcClient.off('error', onError);
      pcClient.disconnect();
    };
  }, [pcClient]);

  const createRequestSignature = (
    config: AxiosRequestConfig,
    date: number
  ): string => {
    const url = new URL(config.url!, config.baseURL);
    const method = config.method?.toUpperCase() || 'GET';

    const sortedSearchParams = Array.from(url.searchParams.entries())
      .sort(([k1, v1], [k2, v2]) => {
        if (k1 === k2) {
          return v1.localeCompare(v2);
        }
        return k1.localeCompare(k2);
      })
      .map(
        ([key, value]) =>
          `${decodeURIComponent(key)}=${decodeURIComponent(value)}`
      )
      .join('&');

    let bodyString = '';
    if (config.data) {
      if (typeof config.data === 'string') {
        try {
          const parsedData = JSON.parse(config.data);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const sortObject = (obj: any): any => {
            if (Array.isArray(obj)) {
              return obj.map(sortObject);
            } else if (obj && typeof obj === 'object') {
              return (
                Object.keys(obj)
                  .sort()
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .reduce((result: any, key) => {
                    result[key] = sortObject(obj[key]);
                    return result;
                  }, {})
              );
            }
            return obj;
          };
          bodyString = JSON.stringify(sortObject(parsedData));
        } catch {
          bodyString = config.data;
        }
      } else {
        bodyString = JSON.stringify(config.data);
      }
    }

    const convertToUnicode = (str: string): string => {
      // eslint-disable-next-line no-control-regex
      return str.replace(/[^\u0000-\u007F]/g, (char) => {
        return '\\u' + char.codePointAt(0)?.toString(16).padStart(4, '0');
      });
    };

    const stringToSign = `${method}&${
      config.url?.split('?')[0] || ''
    }&${sortedSearchParams}&${
      bodyString === '{}' ? '' : bodyString
    }&${Math.floor(date / 1000)}&4fc6a4f3b1110317`;

    const hmac = CryptoJS.HmacSHA256(
      convertToUnicode(stringToSign),
      'b00b89993af92d1b1963177261649fff22f09f06e286bc4d3b0a89baf4fbe7ea'
    );

    return hmac.toString(CryptoJS.enc.Hex);
  };

  const startCall = useCallback(async () => {
    if (!pipecatClientRef.current || !isMountedRef.current) {
      console.warn('Pipecat client not initialized or unmounted');
      return;
    }
    try {
      setBotMessage('Waiting to hear from you !');
      pendingTextRef.current = '';
      isSpeakingRef.current = false;
      hasTtsTextRef.current = false;
      setSessionStatus('connecting');
      playRef.current(sounds.ringingSound);

      const authToken = await ensureFreshAuthToken();
      const apiPath = BOT_SERVER_URL + 'start_bot';
      const requestBody = {
        interview_type: type,
        resume: isResume,
        meeting_from_flow:
          flow === 'onboarding' ? 'onboarding' : 'matchmaker_tab',
        language: selectedLanguage,
      };

      const requestConfig: AxiosRequestConfig = {
        url: apiPath,
        method: 'POST',
        data: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
        } as unknown as AxiosHeaders,
      };
      console.log('=====>>>', JSON.stringify(requestConfig));

      const commonHeaders = await getCommonHeaders();
      const date = Date.now();
      const requestSignature = createRequestSignature(requestConfig, date);
      const clientSignature = getClientSignature(date, requestSignature);

      const headers = {
        Accept: 'application/json',
        ...commonHeaders,
        ClientSignature: clientSignature,
        Authorization: authToken || '',
      };
      await pipecatClientRef.current.initDevices();
      if (!isMountedRef.current || hasNavigatedRef.current) return;

      const data = (await pipecatClientRef.current.startBot({
        endpoint: BOT_SERVER_URL + 'start_bot',
        headers: new Headers(headers),
        requestData: requestBody,
      })) as {
        session_id: string;
        room_url: string;
        token: string;
        status: string;
        interview_type: string;
        resumed_topics: string[];
      };
      sessionId.current = data.session_id;

      await pipecatClientRef.current.connect(data);

      if (!isMountedRef.current || hasNavigatedRef.current) {
        pipecatClientRef.current.disconnect();
      }
    } catch (error) {
      if (isMountedRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError?.((error as any)?.message || 'Failed to start call');
        setSessionStatus('idle');
      }
    }
  }, [type, isResume, flow, selectedLanguage, onError]);

  const showPermissionDeniedAlert = useCallback(() => {
    Alert.alert(
      'Microphone access required',
      'You must enable microphone access in your settings for voice recognition features',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Settings',
          onPress: async () => {
            if (Platform.OS === 'ios') {
              await Linking.openURL('app-settings:');
            } else {
              await Linking.openSettings();
            }
          },
        },
      ],
      { cancelable: false }
    );
  }, []);

  const requestMicrophonePermission = useCallback(async () => {
    try {
      const { status: existingStatus, canAskAgain } =
        await Audio.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (finalStatus !== 'granted' && canAskAgain) {
        const requestedStatus = await Audio.requestPermissionsAsync();
        finalStatus = requestedStatus.status;
      }

      if (finalStatus === 'granted') {
        if (existingStatus !== 'granted') {
          onMicrophoneAccess?.(true);
        }
        return true;
      } else {
        onMicrophoneAccess?.(false);
        showPermissionDeniedAlert();
        return false;
      }
    } catch (error) {
      console.error('Error requesting microphone permission:', error);
      showPermissionDeniedAlert();
      return false;
    }
  }, [onMicrophoneAccess, showPermissionDeniedAlert]);

  const onToggleMic = useCallback(async () => {
    if (sessionStatus === 'idle' && !hasNavigatedRef.current) {
      const { status: value } = await Audio.getPermissionsAsync();
      onTapToSpeak?.({ microphone_access_status: value });
      setSessionStatus('connecting');
      const hasPermission = await requestMicrophonePermission();
      if (hasPermission) {
        await startCall();
      } else {
        setSessionStatus('idle');
      }
    }
  }, [
    sessionStatus,
    hasNavigatedRef,
    onTapToSpeak,
    requestMicrophonePermission,
    startCall,
  ]);

  const onToggleMicRef = useRef(onToggleMic);
  useEffect(() => {
    onToggleMicRef.current = onToggleMic;
  }, [onToggleMic]);

  const onPressTapToTalk = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onToggleMic();
  }, [onToggleMic]);

  const onToggleMute = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    pipecatClientRef.current?.enableMic(!newMuted);
  };

  const onToggleSpeaker = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const newSpeakerOn = !isSpeakerOn;
    setIsSpeakerOn(newSpeakerOn);
    if (Platform.OS === 'android') {
      // playThroughEarpieceAndroid: false → loudspeaker, true → earpiece
      Audio.setAudioModeAsync({
        playThroughEarpieceAndroid: !newSpeakerOn,
      }).catch(console.error);
    }
  };

  const onStop = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    onPressStopCall?.({
      call_duration: duration,
      session_id: sessionId.current,
    });
    onSave('stop_button');
  }, [onPressStopCall, onSave]);

  const onAnimationFinish = useCallback(() => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    pcClient.disconnect();
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    onSuccess({ call_duration: duration, session_id: sessionId.current });
  }, [onSuccess, pcClient]);

  const confirmationModalRef = useRef<CenterModalRef>(null);
  const onPressEndCall = useCallback(() => {
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    onEndPress?.({
      call_duration: duration,
      session_id: sessionId.current,
    });
    setShowCallDisconnectSheet(true);
  }, [onEndPress]);

  const handleClose = useCallback(() => {
    if (hasNavigatedRef.current) return;
    if (sessionId.current) {
      onPressEndCall();
      return;
    }
    hasNavigatedRef.current = true;
    pcClient.disconnect();
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    onClose?.();
    if (flow === 'profile') {
      onSuccess?.({
        call_duration: duration,
        session_id: sessionId.current,
        call_ended_by: 'back_button',
      });
    }
  }, [onClose, onSuccess, pcClient, flow, onPressEndCall]);

  const handleEndCallBeforeConnection = useCallback(() => {
    handleClose();
  }, [handleClose]);

  useEffect(() => {
    if (showSuccess && flow === 'profile') {
      const timer = setTimeout(() => {
        onAnimationFinish();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess, flow, onAnimationFinish]);

  const startedRef = useRef(false);

  useEffect(() => {
    if (startAutomatically && isPreferencesFetched) {
      if (!startedRef.current) {
        startedRef.current = true;
        if (!preferences?.language) {
          setShowLanguageSelectionModal(true);
        } else {
          setTimeout(() => {
            onToggleMic();
          }, 500);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startAutomatically, isPreferencesFetched, preferences]);

  const renderStatus = () => {
    if (sessionStatus === 'connecting') {
      return <ActivityIndicator color={colors.common.white} />;
    }

    if (sessionStatus === 'listening' || sessionStatus === 'thinking') {
      return (
        <StyledText numberOfLines={2} style={styles.statusText} variant="b1-m">
          {sessionStatus === 'thinking' ? thinkingMessage : `Listening...`}
        </StyledText>
      );
    }
    if (sessionStatus === 'speaking') {
      return (
        <TwoLineStreamingText
          containerStyle={styles.streamingTextContainer}
          delay={330}
          subtitle={botMessage}
          textStyle={styles.statusText}
          variant="b1-m"
          onAnimationComplete={handleAnimationComplete}
        />
      );
    }

    const messages = {
      idle: 'Waiting to hear from you !',
    };

    return (
      <StyledText numberOfLines={2} style={styles.statusText} variant="b2-m">
        {messages[sessionStatus] || messages.idle}
      </StyledText>
    );
  };

  const onPressKeepTalking = () => {
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    onStopContinueCall?.({
      call_duration: duration,
      session_id: sessionId.current,
    });
    confirmationModalRef.current?.dismiss();
  };
  const onPressSaveMyResponses = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    onStop();
  }, [onStop]);

  const onTapChat = useCallback(async () => {
    onPressChat?.({ selected_cta: button1Title });
  }, [onPressChat, button1Title]);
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
  const endCallAfterFeedbackRef = useRef(false);
  const onSubmitFeedback = useCallback(
    (feedback: string) => {
      if (isFeedbackLoading) return;
      feedbackSheetRef.current?.dismiss();
      updateOracleFeedbackMutation({
        payload: {
          feedback_text: feedback.trim(),
        },
      });
      if (endCallAfterFeedbackRef.current) {
        endCallAfterFeedbackRef.current = false;
        onSave('end_call');
      }
    },
    [isFeedbackLoading, onSave, updateOracleFeedbackMutation]
  );
  return (
    <ScreenFrame screenName="VoiceInput">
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
      <View style={styles.wrapper}>
        <Animated.View style={[styles.header, wrapperStyle]}>
          {flow === 'profile' ? (
            <Pressable style={styles.headerIcon} onPress={handleClose}>
              <BackWithShaft color={colors.common.white} size={16} />
            </Pressable>
          ) : null}
        </Animated.View>
        <Animated.View style={[styles.container, animatedContainerStyle]}>
          <Animated.View style={animatedTopSpacerStyle} />
          <Animated.View
            layout={LinearTransition}
            style={[
              styles.contentInside,
              connected && { flex: 1, marginBottom: dimensions[7] },
            ]}
          >
            <View style={[styles.insideWrap, connected && styles.flex1]}>
              <Animated.View
                pointerEvents={isIntroFinished ? 'auto' : 'none'}
                style={[
                  animatedActiveStyle,
                  { zIndex: 1 },
                  !isIntroFinished && { position: 'absolute', width: '100%' },
                  connected && styles.flex1,
                ]}
              >
                <View
                  style={[
                    styles.contentInsideWrap,
                    connected && styles.connectedInsideWrap,
                  ]}
                >
                  <StyledText style={styles.title} variant="h3">
                    {isForOnboardingIdealMatch
                      ? `Talk to Riya. She'll help you find your best match.`
                      : type === 'ideal_match'
                      ? `Help Riya find your dream match.`
                      : `Share your story with Riya`}
                  </StyledText>
                  <View
                    style={
                      connected
                        ? styles.connectedAvatarWrap
                        : styles.preConnectAvatarWrap
                    }
                  >
                    <FastImage
                      source={require('@images/common/riya-circle.webp')}
                      style={{ width: 120, aspectRatio: 1 }}
                    />
                    {connected ? (
                      <CallTimer startTimeRef={callStartTimeRef} />
                    ) : null}
                    {sessionStatus === 'speaking' ? (
                      <AnimatedLottieView
                        autoPlay
                        loop
                        source={require('@lottie/voice-input/match-maker-speaking.json')}
                        style={{
                          width: 120,
                          height: 40,
                          marginTop: dimensions[5],
                        }}
                      />
                    ) : sessionStatus === 'listening' ||
                      sessionStatus === 'thinking' ? (
                      <AnimatedLottieView
                        autoPlay
                        loop
                        source={require('@lottie/voice-input/match-maker-listening.json')}
                        style={{
                          width: 80,
                          height: 20,
                          marginTop: dimensions[5],
                        }}
                      />
                    ) : null}
                    {connected ? (
                      <View style={styles.statusContainer}>
                        {renderStatus()}
                      </View>
                    ) : null}
                  </View>
                  {!connected ? (
                    sessionStatus === 'idle' && isForOnboardingIdealMatch ? (
                      <Pressable
                        style={styles.micAction}
                        onPress={onPressTapToTalk}
                      >
                        <View pointerEvents="none" style={styles.micIconInner}>
                          <FastImage
                            source={require('@images/common/microphone.webp')}
                            style={styles.micIcon}
                          />
                        </View>
                        <StyledText style={styles.infoText} variant="b2">
                          Tap to talk
                        </StyledText>
                      </Pressable>
                    ) : (
                      <View style={styles.controllButton}>
                        <View>
                          <View style={styles.shimmerContainer}>
                            <StyledText
                              style={styles.connectingText}
                              variant="b2-m"
                            >
                              Connecting with riya..
                            </StyledText>
                            <StyledText style={styles.infoText2} variant="b2-m">
                              🎧 Wear headphones for the best experience
                            </StyledText>
                          </View>
                        </View>
                        <View style={styles.activeControls}>
                          <View style={styles.pausedState}>
                            <Pressable
                              style={styles.iconTextWrap}
                              onPress={handleEndCallBeforeConnection}
                            >
                              <View
                                style={{
                                  ...styles.saveIconInner,
                                  backgroundColor:
                                    colors.background.iconGreyBackground,
                                }}
                              >
                                <CallIcon
                                  color={colors.semantics.cinnamonRedRed_1}
                                  size={28}
                                />
                              </View>
                              <StyledText
                                style={styles.endBlackText}
                                variant="b2-m"
                              >
                                End
                              </StyledText>
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    )
                  ) : (
                    <View style={styles.activeControls}>
                      <View style={styles.pausedState}>
                        <View style={styles.buttonNudgeWrap}>
                          {isMuted ? (
                            <View style={styles.micNudgeWrap}>
                              <View style={styles.speakerNudge}>
                                <StyledText
                                  style={styles.speakerNudgeText}
                                  variant="b2-m"
                                >
                                  Mic is off
                                </StyledText>
                              </View>
                              <View style={styles.speakerNudgeCaret} />
                            </View>
                          ) : null}
                          <Pressable
                            style={styles.iconTextWrap}
                            onPress={onToggleMute}
                          >
                            <View style={styles.muteUnmuteIcon}>
                              <MicOffIcon
                                color={
                                  isMuted
                                    ? colors.background.tidalGreen
                                    : colors.background.white
                                }
                              />
                            </View>
                            <StyledText style={styles.infoText} variant="b2-m">
                              {'Mute'}
                            </StyledText>
                          </Pressable>
                        </View>
                        <View style={styles.buttonNudgeWrap}>
                          {!isMuted && !isSpeakerOn ? (
                            <View style={styles.speakerNudgeWrap}>
                              <View style={styles.speakerNudge}>
                                <StyledText
                                  style={styles.speakerNudgeText}
                                  variant="b2-m"
                                >
                                  Speaker is off, switch to earpiece
                                </StyledText>
                              </View>
                              <View style={styles.speakerNudgeCaret} />
                            </View>
                          ) : null}
                          <Pressable
                            style={styles.iconTextWrap}
                            onPress={onToggleSpeaker}
                          >
                            <View
                              style={{
                                ...styles.muteUnmuteIcon,
                                backgroundColor:
                                  colors.background.iconBackgroundSecondary,
                              }}
                            >
                              <SpeakerIcon
                                size={24}
                                color={
                                  isSpeakerOn
                                    ? colors.background.tidalGreen
                                    : colors.common.white
                                }
                              />
                            </View>
                            <StyledText style={styles.infoText} variant="b2-m">
                              {'Speaker'}
                            </StyledText>
                          </Pressable>
                        </View>
                        <Pressable
                          style={styles.iconTextWrap}
                          onPress={onPressEndCall}
                        >
                          <View
                            style={{
                              ...styles.saveIconInner,
                              backgroundColor:
                                colors.background.iconGreyBackground,
                            }}
                          >
                            <CallIcon
                              color={colors.semantics.cinnamonRedRed_1}
                              size={28}
                            />
                          </View>
                          <StyledText style={styles.endText} variant="b2-m">
                            End
                          </StyledText>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </View>
              </Animated.View>
              {!isIntroFinished && (
                <Animated.View
                  pointerEvents="box-none"
                  style={[animatedIntroStyle, styles.intro]}
                >
                  <View style={[styles.contentIntroInsideWrap, { gap: 12 }]}>
                    <View
                      style={[
                        styles.introInfo,
                        { paddingBottom: dimensions[2] },
                      ]}
                    >
                      <StyledText style={styles.introTileText} variant="h2">
                        Meet Riya
                      </StyledText>
                      <StyledGradientText
                        colors={['#E1F5A2', '#8DCFA3']}
                        style={styles.introSubtitleText}
                        variant="h2"
                      >
                        Personal Matchmaker
                      </StyledGradientText>
                      <StyledText
                        style={[styles.betaTag, { marginTop: 16 }]}
                        variant="c1-m"
                      >
                        BETA Version
                      </StyledText>
                    </View>
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/common/bot-riya.webp')}
                      style={styles.botRiya}
                    />
                    <StyledText
                      variant="b1"
                      style={[
                        styles.descText,
                        {
                          paddingHorizontal: dimensions[4],
                          paddingTop: dimensions[2],
                        },
                      ]}
                    >
                      {isForOnboardingIdealMatch
                        ? `Talk to Riya. She'll help you find your best match.`
                        : `Tell Riya what you’re looking for so she can find the right match.`}
                    </StyledText>
                    <View style={styles.privateRecording}>
                      <LockIcon color={colors.typography.tDisabled} size={12} />
                      <StyledText
                        style={styles.privateRecordingTxt}
                        variant="c1"
                      >
                        Recordings stay private
                      </StyledText>
                    </View>
                    <View style={styles.buttonContainer}>
                      <LinearGradient
                        colors={['#093B5D', '#03253A']}
                        style={styles.chatCallWrap}
                      />
                      <View style={styles.buttonRow}>
                        <View style={styles.buttonItem}>
                          <PrimaryButton
                            borderWidth={0}
                            label={button1Title}
                            size="md"
                            variant="white"
                            icon={
                              <ChatIcon
                                color={colors.primary.yaleBlue}
                                size={16}
                              />
                            }
                            onPress={onTapChat}
                          />
                        </View>
                        <View style={styles.buttonItem}>
                          <PrimaryButton
                            borderWidth={0}
                            icon={<PhoneIcon />}
                            label={button2Title}
                            size="md"
                            variant="aquaGreen"
                            onPress={onPressTalkToRiya}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              )}
            </View>
          </Animated.View>
          {!connected && <View style={styles.flex1} />}
        </Animated.View>
        {!connected && (
          <Animated.View style={[styles.footer, animatedBottomStyle]}>
            <View style={styles.footerInfoWrap}>
              <View style={styles.footerIconWrap}>
                <LanguageIcon
                  color={colors.typography.typoSecondary}
                  size={14}
                />
              </View>
              <StyledText style={styles.footerText} variant="b2-m">
                {`Riya responds in English but she understands any language you speak.`}
              </StyledText>
            </View>
            <View style={styles.divider} />
            <View style={styles.footerInfoWrap}>
              <View style={styles.footerIconWrap}>
                <ReloadIcon color={colors.typography.typoSecondary} size={12} />
              </View>
              <StyledText style={styles.footerText} variant="b2-m">
                {`If the audio is unclear, tell Riya to "Repeat."`}
              </StyledText>
            </View>
            <View style={styles.divider} />
            <View style={styles.footerInfoWrap}>
              <View style={styles.footerIconWrap}>
                <LockIcon color={colors.typography.typoSecondary} size={12} />
              </View>
              <StyledText style={styles.footerText} variant="b2-m">
                {`Voice data stay private.`}
              </StyledText>
            </View>
          </Animated.View>
        )}
        {!connected &&
        !isIntroFinished &&
        (type === 'about_me' || type === 'ideal_match') ? (
          <Animated.View style={animatedIntroStyle}>
            <Pressable style={styles.skipButton} onPress={handleClose}>
              <StyledText style={styles.skipText}>Remind me later</StyledText>
            </Pressable>
          </Animated.View>
        ) : null}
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
          End this call?
        </StyledText>
        <View style={styles.confirmationOptions}>
          <TouchableOpacity
            style={styles.confirmationOption}
            onPress={onPressSaveMyResponses}
          >
            <StyledText style={styles.confirmationOptionText}>
              Yes, save my responses
            </StyledText>
          </TouchableOpacity>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <TouchableOpacity
            style={styles.confirmationOption}
            onPress={onPressKeepTalking}
          >
            <StyledText style={styles.confirmationOptionText}>
              Keep talking
            </StyledText>
          </TouchableOpacity>
        </View>
      </CenterModal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showLanguageSelectionModal}
      >
        <LanguageSelectorModal
          isSettingLanguage={isSettingLanguage}
          languages={['English', 'Hindi', 'Others']}
          selectedLanguage={selectedLanguage}
          onClose={() => startCallWithLanguage('English')}
          onLanguageChange={setSelectedLanguage}
          onLanguageSave={onLanguageSave}
        />
      </Modal>
      <CallDisconnectReasonBottomSheet
        isVisible={showCallDisconnectSheet}
        primaryCtaPressed={(reason) => {
          setShowCallDisconnectSheet(false);
          if (
            reason === "I'm outside & can't talk right now" ||
            reason === 'I prefer texting'
          ) {
            onSave('end_call').then(() =>
              onPressChat?.({ selected_cta: button1Title })
            );
          } else {
            onSave('end_call');
          }
        }}
        secondayCtaPressed={() => {
          setShowCallDisconnectSheet(false);
          onSave('end_call');
        }}
        onClose={() => setShowCallDisconnectSheet(false)}
        onTechnicalIssuePressed={() => {
          endCallAfterFeedbackRef.current = true;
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
  );
};

export default VoiceInputWrapper;
