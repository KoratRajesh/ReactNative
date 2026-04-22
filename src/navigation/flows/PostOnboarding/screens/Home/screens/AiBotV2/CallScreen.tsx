import {
  Alert,
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  AvailableItemsQueryData,
  useAIBotV2Personas,
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import {
  CALL_ENDED_FEEDBACK_TOAST_EVENT,
  CALL_SCREEN_LINEAR_GRADIENT_PROPS,
  LISTNING_LOTTIE,
  RECENTLY_CALLED_KEY,
  SELECTED_LANDUAGE_AI_COMPANION_KEY,
  SPEAKING_LOTTIE,
} from './constants';
import {
  CallIcon,
  HoldFilledIcon,
  InfoIcon,
  MikeIcon,
  MikeOff,
  StyledText,
  WarningIcon,
} from '@components';
import {
  CompositeNavigationProp,
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { MetaInfoStorageKeys, StorageKeys, primitiveStorage } from '@storage';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { colors, dimensions } from '@foundation';

import { AIBotV2StackParamList } from './types';
import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { CallTimeEnded } from './components';
import CryptoJS from 'crypto-js';
import { EventRegister } from 'react-native-event-listeners';
import FastImage from '@d11/react-native-fast-image';
import LanguageSelectionModal from './components/LanguageSelectionModal';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import NetInfo from '@react-native-community/netinfo';
import { PipecatClient } from '@pipecat-ai/client-js';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { QueryKeyGenerator } from '@utils';
import { RNDailyTransport } from '@pipecat-ai/react-native-daily-transport';
import { fetchRefreshToken } from '@api/utils/ApiClient';
import getClientSignature from '@api/utils/getClientSignature';
import getCommonHeaders from '@api/utils/getCommonHeaders';
import { queryClient } from '@providers';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOptionalTabBarVisibility } from '../../providers/TabBarVisibilityProvider';
import { withTiming } from 'react-native-reanimated';
import { useSound } from '@hooks/useSound';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const ringingSound = require('@assets/sounds/Ringing.mp3');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const connectedSound = require('@assets/sounds/call_connected.mp3');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const disconnectedSound = require('@assets/sounds/call_disconnected.mp3');

const AI_COMPANION_BOT_URL =
  'https://drogon.schmooze.tech/ai-voice/v1/companion/';
const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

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

const createRequestSignature = (
  url: string,
  method: string,
  body: string,
  date: number
): string => {
  const convertToUnicode = (str: string): string =>
    // eslint-disable-next-line no-control-regex
    str.replace(/[^\u0000-\u007F]/g, (char) => {
      return '\\u' + char.codePointAt(0)?.toString(16).padStart(4, '0');
    });
  const stringToSign = `${method}&${url.split('?')[0]}&&&${
    body === '{}' ? '' : body
  }&${Math.floor(date / 1000)}&4fc6a4f3b1110317`;
  const hmac = CryptoJS.HmacSHA256(
    convertToUnicode(stringToSign),
    'b00b89993af92d1b1963177261649fff22f09f06e286bc4d3b0a89baf4fbe7ea'
  );
  return hmac.toString(CryptoJS.enc.Hex);
};

type CallStatus = 'disconnected' | 'connecting' | 'connected' | 'disconnecting';

const CallTimer = React.memo(({ callStatus }: { callStatus: CallStatus }) => {
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (callStatus === 'connected') {
      setCallDuration(0);
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [callStatus]);
  const formatCallDuration = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }, []);

  return (
    <StyledText style={styles.callScreenCallTimerText} variant="b1">
      {formatCallDuration(callDuration)}
    </StyledText>
  );
});

CallTimer.displayName = 'CallTimer';

const CallScreenContent = () => {
  const visibilityContext = useOptionalTabBarVisibility();
  useFocusEffect(
    useCallback(() => {
      if (visibilityContext) {
        visibilityContext.translateY.value = withTiming(150);
      }
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0);
        }
      };
    }, [visibilityContext])
  );

  const purchasedProductRef = useRef<boolean>(false);
  const sessionStartedRefCurrent = useRef(false);
  const isStartingSessionRef = useRef(false);
  const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [appState, setAppState] = useState<AppStateStatus>('active');
  const prevAppStateRef = useRef<AppStateStatus>('active');
  const isConnectedAtleastOnceRef = useRef(false);
  const [subtitle, setSubtitle] = useState('');
  const subtitleScrollRef = useRef<ScrollView>(null);
  const subtitleScrollIntervalRef = useRef<ReturnType<
    typeof setInterval
  > | null>(null);
  // Queue-based subtitle streaming: buffer accumulates all incoming chunks,
  // a single interval drains it char-by-char so nothing is ever skipped.
  const subtitleBufferRef = useRef('');
  const subtitleCharIndexRef = useRef(0);
  const isBotSpeakingForSubtitleRef = useRef(false);
  const subtitleStreamIntervalRef = useRef<ReturnType<
    typeof setInterval
  > | null>(null);
  const startTime = useRef<number>(0);
  const initialAvailableCallDurationInSecondsRef = useRef<number>(0);
  const subtitleTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const backgroundTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const { data: initData } = useFetchInitData();
  const hasHandledLimitExhaustionRef = useRef(false);
  const hasCalledEndCallMutationRef = useRef(false);
  const { data: availbaleItems } = useFetchAvailableItems({});
  const availableCallDuration =
    availbaleItems?.itemsAvailable.aiCallSecond ?? 0;
  const [isCallLimitExausted, setIsCallLimitExausted] = useState(
    availableCallDuration <= 1 && initData?.aiCallStatus === 'PAID'
  );
  const [isLanguageSelectionModalVisible, setIsLanguageSelectionModalVisible] =
    useState(false);

  useEffect(() => {
    if (purchasedProductRef.current) {
      return;
    }
    const newIsCallLimitExhausted = availableCallDuration <= 1;
    setIsCallLimitExausted((prev) => {
      if (prev !== newIsCallLimitExhausted) {
        return newIsCallLimitExhausted && initData?.aiCallStatus === 'PAID';
      }
      return prev;
    });
  }, [availableCallDuration, initData?.aiCallStatus]);

  const { data: userData } = useUserDetailsQuery({});

  const { data: personaScreenData = [] } = useAIBotV2Personas({});
  const navigation =
    useNavigation<
      CompositeNavigationProp<
        NativeStackNavigationProp<AIBotV2StackParamList>,
        NativeStackNavigationProp<PostOnboardingFlowStackParamList>
      >
    >();
  const route = useRoute<RouteProp<AIBotV2StackParamList, 'CallScreen'>>();
  const { selectedAgentIndex } = route.params;
  const selectedAgent = personaScreenData[selectedAgentIndex];
  const hasShownAlert = useRef(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const { play, stop } = useSound({
    enabled: isInternetReachable && !isCallLimitExausted,
  });
  const selectedLanguageRef = useRef<string>('');

  // Pipecat state
  const [callStatus, setCallStatus] = useState<CallStatus>('disconnected');
  const [isBotSpeaking, setIsBotSpeaking] = useState(false);
  const pcClientRef = useRef<PipecatClient | null>(null);
  const sessionIdRef = useRef('');
  const isDevicesInitializedRef = useRef(false);
  const isConnectedSoundPlayedRef = useRef(false);
  const pendingDisconnectRef = useRef(false);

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
    const handleSelectedLanguage = () => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
        if (value) {
          selectedLanguageRef.current = value;
        }
      });
    };
    handleSelectedLanguage();
  }, []);

  const startSubtitleStreamRef = useRef(() => {
    if (subtitleStreamIntervalRef.current) return;
    // Cancel any pending clear timeout — new text is still incoming.
    if (subtitleTimeoutRef.current) {
      clearTimeout(subtitleTimeoutRef.current);
      subtitleTimeoutRef.current = undefined;
    }
    subtitleStreamIntervalRef.current = setInterval(() => {
      const buf = subtitleBufferRef.current;
      const idx = subtitleCharIndexRef.current;
      if (idx < buf.length) {
        subtitleCharIndexRef.current = idx + 1;
        setSubtitle(buf.slice(0, subtitleCharIndexRef.current));
      } else if (!isBotSpeakingForSubtitleRef.current) {
        // Bot has stopped and buffer is drained — stop the interval.
        if (subtitleStreamIntervalRef.current) {
          clearInterval(subtitleStreamIntervalRef.current);
          subtitleStreamIntervalRef.current = null;
        }
        if (subtitleTimeoutRef.current) {
          clearTimeout(subtitleTimeoutRef.current);
        }
        subtitleTimeoutRef.current = setTimeout(() => {
          subtitleBufferRef.current = '';
          subtitleCharIndexRef.current = 0;
          setSubtitle('');
        }, 1500);
      }
    }, 25);
  });

  const clearSubtitleStreamRef = useRef(() => {
    if (subtitleStreamIntervalRef.current) {
      clearInterval(subtitleStreamIntervalRef.current);
      subtitleStreamIntervalRef.current = null;
    }
    if (subtitleTimeoutRef.current) {
      clearTimeout(subtitleTimeoutRef.current);
    }
    subtitleBufferRef.current = '';
    subtitleCharIndexRef.current = 0;
    isBotSpeakingForSubtitleRef.current = false;
    setSubtitle('');
  });

  // Auto-scroll subtitle to bottom every 2s while bot is speaking
  useEffect(() => {
    if (subtitleScrollIntervalRef.current) {
      clearInterval(subtitleScrollIntervalRef.current);
      subtitleScrollIntervalRef.current = null;
    }
    subtitleScrollIntervalRef.current = setInterval(() => {
      subtitleScrollRef.current?.scrollToEnd({ animated: true });
    }, 1000);
    return () => {
      if (subtitleScrollIntervalRef.current) {
        clearInterval(subtitleScrollIntervalRef.current);
        subtitleScrollIntervalRef.current = null;
      }
    };
  }, []);

  const checkAndUpdateRemainingTime = useCallback(() => {
    if (startTime.current === 0 || hasHandledLimitExhaustionRef.current) {
      return;
    }
    const endTime = Date.now();
    const duration = endTime - startTime.current;
    const durationInSeconds = Math.floor(duration / 1000);
    const remainingDurationInSeconds =
      initialAvailableCallDurationInSecondsRef.current - durationInSeconds;
    queryClient.setQueryData(
      QueryKeyGenerator.AvailableItems(),
      (oldData: AvailableItemsQueryData) => {
        return {
          ...oldData,
          itemsAvailable: {
            ...oldData.itemsAvailable,
            aiCallSecond: Math.max(remainingDurationInSeconds, 0),
          },
        };
      }
    );
  }, []);

  const connectionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const getContext = useCallback(() => {
    let structuredPrompt = '';
    const previousConversation = primitiveStorage.getString(
      MetaInfoStorageKeys.PreviousConversationKey +
        `_${selectedAgent?.personaId}`
    );
    if (previousConversation) {
      const parsedConversation = JSON.parse(previousConversation);
      if (Array.isArray(parsedConversation) && parsedConversation.length > 0) {
        structuredPrompt = `
        You are having a conversation with a user. You are to continue the conversation based on the previous conversation.\n
        Previous conversation:\n${parsedConversation
          .map(
            (message: { role: string; message: string; timestamp: Date }) => {
              const roleLabel = message.role === 'user' ? 'User' : 'Agent';
              return `${roleLabel}: ${message.message}`;
            }
          )
          .join('\n')}`;
      }
    }
    return structuredPrompt;
  }, [selectedAgent?.personaId]);

  // Stable refs for callbacks used inside Pipecat event handlers
  const availableCallDurationRef = useRef(availableCallDuration);
  useEffect(() => {
    availableCallDurationRef.current = availableCallDuration;
  }, [availableCallDuration]);

  const selectedAgentPersonaIdRef = useRef(selectedAgent?.personaId);
  useEffect(() => {
    selectedAgentPersonaIdRef.current = selectedAgent?.personaId;
  }, [selectedAgent?.personaId]);

  const checkAndUpdateRemainingTimeRef = useRef(checkAndUpdateRemainingTime);
  useEffect(() => {
    checkAndUpdateRemainingTimeRef.current = checkAndUpdateRemainingTime;
  }, [checkAndUpdateRemainingTime]);

  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  }, [play]);

  // Set up Pipecat event listeners
  useEffect(() => {
    const onConnected = () => {
      if (pendingDisconnectRef.current) {
        pcClient.disconnect();
        return;
      }

      const conversationId = sessionIdRef.current;

      if (connectionTimeoutRef.current) {
        clearTimeout(connectionTimeoutRef.current);
        connectionTimeoutRef.current = null;
      }
      startTime.current = Date.now();
      initialAvailableCallDurationInSecondsRef.current =
        availableCallDurationRef.current;
      connectionTimeoutRef.current = setTimeout(() => {
        checkAndUpdateRemainingTimeRef.current();
      }, Math.max(initialAvailableCallDurationInSecondsRef.current - 1, 0) * 1000);
      hasHandledLimitExhaustionRef.current = false;
      hasCalledEndCallMutationRef.current = false;
      primitiveStorage.set(
        MetaInfoStorageKeys.CallConversationId,
        conversationId
      );
      setIsMicMuted(false);
      setCallStatus('connected');
      isConnectedAtleastOnceRef.current = true;
    };

    const onDisconnected = () => {
      setCallStatus('disconnected');
      setIsBotSpeaking(false);
      if (isConnectedAtleastOnceRef.current) {
        playRef.current(disconnectedSound);
      }

      // Always reset session flags when disconnected to allow future attempts
      sessionStartedRefCurrent.current = false;
      isStartingSessionRef.current = false;

      if (hasCalledEndCallMutationRef.current) {
        return;
      }
      hasCalledEndCallMutationRef.current = true;
      checkAndUpdateRemainingTimeRef.current();
      if (connectionTimeoutRef.current) {
        clearTimeout(connectionTimeoutRef.current);
        connectionTimeoutRef.current = null;
      }
      setIsMicMuted(false);
    };

    const onBotStartedSpeaking = () => {
      setIsBotSpeaking(true);
      isBotSpeakingForSubtitleRef.current = true;
      clearSubtitleStreamRef.current();
    };

    const onBotStoppedSpeaking = () => {
      setIsBotSpeaking(false);
      // Signal the interval to stop once it drains the remaining buffer.
      isBotSpeakingForSubtitleRef.current = false;
    };

    const onBotTtsText = (data: { text?: string }) => {
      if (data.text) {
        subtitleBufferRef.current +=
          (subtitleBufferRef.current ? ' ' : '') + data.text;
        startSubtitleStreamRef.current();
      }
    };

    const onBotOutput = (data: { text?: string; spoken?: boolean }) => {
      const text = data.text?.trim();
      if (!text || !data.spoken) return;

      checkAndUpdateRemainingTimeRef.current();
      const newMessage = {
        role: 'agent',
        message: text,
        timestamp: new Date(),
      };
      const personaId = selectedAgentPersonaIdRef.current;
      const storedConversation = primitiveStorage.getString(
        MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`
      );
      if (storedConversation) {
        const parsedConversation = JSON.parse(storedConversation);
        parsedConversation.push(newMessage);
        const last50Messages = parsedConversation.slice(-50);
        primitiveStorage.set(
          MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`,
          JSON.stringify(last50Messages)
        );
      } else {
        primitiveStorage.set(
          MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`,
          JSON.stringify([newMessage])
        );
      }
    };

    const onUserStartedSpeaking = () => {
      checkAndUpdateRemainingTimeRef.current();
      clearSubtitleStreamRef.current();
    };

    const onUserTranscript = (data: { final?: boolean; text?: string }) => {
      // Only store final transcripts (not interim/partial results)
      if (!data.final || !data.text?.trim()) return;
      const text = data.text.trim();
      const personaId = selectedAgentPersonaIdRef.current;
      const newMessage = { role: 'user', message: text, timestamp: new Date() };
      const storedConversation = primitiveStorage.getString(
        MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`
      );
      if (storedConversation) {
        const parsedConversation = JSON.parse(storedConversation);
        parsedConversation.push(newMessage);
        primitiveStorage.set(
          MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`,
          JSON.stringify(parsedConversation.slice(-50))
        );
      } else {
        primitiveStorage.set(
          MetaInfoStorageKeys.PreviousConversationKey + `_${personaId}`,
          JSON.stringify([newMessage])
        );
      }
    };

    const onTransportStateChanged = (state: string) => {
      // Only manage status here; sounds are handled in startSession and disconnected event
      if (state === 'connecting' || state === 'authenticating') {
        setCallStatus('connecting');
      } else if (state === 'disconnecting') {
        setCallStatus('disconnecting');
      }
    };

    const onError = (error: { data?: unknown }) => {
      if (pendingDisconnectRef.current) return;

      const isFatal = (error.data as { fatal?: boolean })?.fatal !== false;

      // Non-fatal TTS errors (e.g. Sarvam language mismatch) don't interrupt
      // the call — suppress them to avoid noisy logs.
      if (!isFatal) {
        return;
      }

      console.error('>>Conversation error:', error);
    };

    pcClient.on('connected', onConnected);
    pcClient.on('disconnected', onDisconnected);
    pcClient.on('botStartedSpeaking', onBotStartedSpeaking);
    pcClient.on('botStoppedSpeaking', onBotStoppedSpeaking);
    pcClient.on('botTtsText', onBotTtsText);
    pcClient.on('botOutput', onBotOutput);
    pcClient.on('userStartedSpeaking', onUserStartedSpeaking);
    pcClient.on('userTranscript', onUserTranscript);
    pcClient.on('transportStateChanged', onTransportStateChanged);
    pcClient.on('error', onError);

    pcClientRef.current = pcClient;

    return () => {
      pcClient.off('connected', onConnected);
      pcClient.off('disconnected', onDisconnected);
      pcClient.off('botStartedSpeaking', onBotStartedSpeaking);
      pcClient.off('botStoppedSpeaking', onBotStoppedSpeaking);
      pcClient.off('botTtsText', onBotTtsText);
      pcClient.off('botOutput', onBotOutput);
      pcClient.off('userStartedSpeaking', onUserStartedSpeaking);
      pcClient.off('userTranscript', onUserTranscript);
      pcClient.off('transportStateChanged', onTransportStateChanged);
      pcClient.off('error', onError);
      pendingDisconnectRef.current = true;
      pcClient.disconnect();
    };
  }, [pcClient]);

  // Play connected sound when status changes to connected
  useEffect(() => {
    if (callStatus === 'connected') {
      if (!isConnectedSoundPlayedRef.current) {
        stop().then(() => {
          play(connectedSound);
        });
        isConnectedSoundPlayedRef.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.AIBotV2,
          eventName: 'Call Connected',
          properties: {
            persona_id: selectedAgent?.personaId ?? '',
            voice_agent_id: selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
            screen_ab_exp_name: 'ai_companion_monetisation_experiment',
            screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
            screen_ab_platform: 'Growthbook',
            bot_language: selectedLanguageRef.current,
          },
        });
      }
    }
  }, [
    callStatus,
    play,
    selectedAgent.hasFreeCallSeconds,
    selectedAgent?.personaId,
    selectedAgent.voiceAgentDetails?.voiceAgentId,
    stop,
  ]);

  // Initial context and language are passed via requestData to the bot server.
  // No need to send them again via sendText after connection.
  const startSession = useCallback(async () => {
    if (!pcClientRef.current || isStartingSessionRef.current) return;
    try {
      isStartingSessionRef.current = true;
      pendingDisconnectRef.current = false;
      // Start ringing and show connecting immediately, before async ops
      setCallStatus('connecting');
      play(ringingSound);

      let language = selectedLanguageRef.current;
      if (!language) {
        language =
          (await AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY)) ||
          'english';
      }

      const authToken = await ensureFreshAuthToken();
      const endpoint = AI_COMPANION_BOT_URL + 'start_bot';
      const requestBody = JSON.stringify({
        persona_id: selectedAgent?.personaId,
        voice_agent_id: selectedAgent?.voiceAgentDetails?.voiceAgentId,
        user_id: userData?.userId,
        language,
        previous_context: getContext(),
      });

      const commonHeaders = await getCommonHeaders();
      const date = Date.now();
      const requestSignature = createRequestSignature(
        endpoint,
        'POST',
        requestBody,
        date
      );
      const clientSignature = getClientSignature(date, requestSignature);

      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...commonHeaders,
        ClientSignature: clientSignature,
        Authorization: authToken || '',
      };

      if (!isDevicesInitializedRef.current) {
        await pcClientRef.current.initDevices();
        isDevicesInitializedRef.current = true;
      }

      const data = (await pcClientRef.current.startBot({
        endpoint,
        headers: new Headers(headers),
        requestData: {
          persona_id: selectedAgent?.personaId ?? null,
          voice_agent_id:
            selectedAgent?.voiceAgentDetails?.voiceAgentId ?? null,
          user_id: userData?.userId ?? null,
          language,
          previous_context: getContext(),
        },
      })) as { session_id: string; room_url: string; token: string };

      sessionIdRef.current = data.session_id;
      await pcClientRef.current.connect(data);

      if (pendingDisconnectRef.current) {
        pcClientRef.current.disconnect();
        return;
      }
    } catch (error) {
      console.error('Error starting session:', error);
      setCallStatus('disconnected');
      sessionStartedRefCurrent.current = false;
      isStartingSessionRef.current = false;
    } finally {
      isStartingSessionRef.current = false;
    }
  }, [
    selectedAgent?.personaId,
    selectedAgent?.voiceAgentDetails?.voiceAgentId,
    userData?.userId,
    getContext,
    play,
  ]);

  // Handle call limit exhausted
  useEffect(() => {
    if (isCallLimitExausted && !hasHandledLimitExhaustionRef.current) {
      hasHandledLimitExhaustionRef.current = true;
      pcClientRef.current?.enableMic(false);
      setIsMicMuted(true);
      setSubtitle('');
      pcClientRef.current?.disconnect();
    }
  }, [isCallLimitExausted]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setAppState(state);
    });
    return () => {
      subscription.remove();
    };
  }, []);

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

  const sessionStartedRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (sessionStartedRefCurrent.current) {
      return;
    }

    const requestMicrophonePermission = async () => {
      try {
        if (sessionStartedRefCurrent.current) {
          return;
        }
        sessionStartedRefCurrent.current = true;
        const { status: existingStatus, canAskAgain } =
          await getRecordingPermissionsAsync();
        let finalStatus = existingStatus;
        if (finalStatus !== 'granted' && canAskAgain) {
          const requestedStatus = await requestRecordingPermissionsAsync();
          finalStatus = requestedStatus.status;
        }
        if (finalStatus === 'granted') {
          if (isCallLimitExausted) {
            sessionStartedRefCurrent.current = false;
            return;
          }
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIBotV2,
            eventName: 'Microphone permission granted',
            properties: {
              persona_id: selectedAgent?.personaId ?? '',
              voice_agent_id:
                selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
              screen_ab_exp_name: 'ai_companion_monetisation_experiment',
              screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                ? 'A'
                : 'B',
              screen_ab_platform: 'Growthbook',
              bot_language: selectedLanguageRef.current,
            },
          });
          await startSession();
        } else {
          sessionStartedRefCurrent.current = false;
          if (!hasShownAlert.current) {
            hasShownAlert.current = true;
            showPermissionDeniedAlert();
          }
        }
      } catch (error) {
        console.error('Error requesting microphone permission:', error);
        sessionStartedRefCurrent.current = false;
        showPermissionDeniedAlert();
      }
    };

    const showPermissionDeniedAlert = () => {
      Alert.alert(
        'Microphone access required',
        'You must enable microphone access in your settings for voice recognition features',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              }
            },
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
    };

    if (sessionStartedRef.current) {
      clearTimeout(sessionStartedRef.current);
    }
    sessionStartedRef.current = setTimeout(() => {
      if (isInternetReachable && !sessionStartedRefCurrent.current) {
        requestMicrophonePermission();
      } else if (!isInternetReachable) {
        sessionStartedRefCurrent.current = false;
        console.log('>>Disconnecting call in requestMicrophonePermission');
        pcClientRef.current?.disconnect();
      }
    }, 1000);
    return () => {
      if (sessionStartedRef.current) {
        clearTimeout(sessionStartedRef.current);
      }
    };
  }, [
    isCallLimitExausted,
    isInternetReachable,
    navigation,
    selectedAgent.hasFreeCallSeconds,
    selectedAgent?.personaId,
    selectedAgent.voiceAgentDetails?.voiceAgentId,
    startSession,
  ]);

  useEffect(() => {
    const prevAppState = prevAppStateRef.current;
    const isTransitioningToActive =
      prevAppState !== 'active' && appState === 'active';
    if (isTransitioningToActive) {
      if (backgroundTimeoutRef.current) {
        clearTimeout(backgroundTimeoutRef.current);
        backgroundTimeoutRef.current = null;
      }
      pcClientRef.current?.enableMic(true);
      if (!sessionStartedRefCurrent.current && !isCallLimitExausted) {
        sessionStartedRefCurrent.current = true;
        startSession();
      }
    } else if (appState !== 'active') {
      pcClientRef.current?.enableMic(false);
      backgroundTimeoutRef.current = setTimeout(() => {
        console.log('>>Disconnecting call in timeout');
        pcClientRef.current?.disconnect();
        backgroundTimeoutRef.current = null;
        sessionStartedRefCurrent.current = false;
      }, 30000);
    }

    prevAppStateRef.current = appState;
    return () => {
      if (backgroundTimeoutRef.current) {
        clearTimeout(backgroundTimeoutRef.current);
        backgroundTimeoutRef.current = null;
      }
    };
  }, [appState, isCallLimitExausted, selectedAgent.personaId, startSession]);

  const handleCleanupBeforeRemove = useCallback(async () => {
    try {
      if (subtitleTimeoutRef.current) {
        clearTimeout(subtitleTimeoutRef.current);
      }
      console.log('>>Disconnecting call in handleCleanupBeforeRemove');
      pcClientRef.current?.disconnect();
      if (isConnectedAtleastOnceRef.current) {
        primitiveStorage.set(
          MetaInfoStorageKeys.LastAiCallDuration,
          (Date.now() - startTime.current) / 1000
        );
        EventRegister.emit(CALL_ENDED_FEEDBACK_TOAST_EVENT);
        primitiveStorage.set(
          RECENTLY_CALLED_KEY +
            '_' +
            selectedAgent.voiceAgentDetails?.voiceAgentId,
          Date.now()
        );
      }
      stop();
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIBotV2,
        eventName: 'Disconnect Call',
        properties: {
          persona_id: selectedAgent?.personaId ?? '',
          voice_agent_id: selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
          screen_ab_exp_name: 'ai_companion_monetisation_experiment',
          screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
          screen_ab_platform: 'Growthbook',
          remaining_balance: availbaleItems?.itemsAvailable?.aiCallSecond ?? 0,
          balance_unit: 'seconds',
          bot_language: selectedLanguageRef.current,
        },
      });
      pcClient.disconnect();
    } catch (error) {
      console.error(
        '>>Error cleaning up before remove:',
        error,
        selectedAgent.voiceAgentDetails?.voiceAgentId
      );
    }
  }, [
    stop,
    selectedAgent?.personaId,
    selectedAgent.voiceAgentDetails?.voiceAgentId,
    selectedAgent.hasFreeCallSeconds,
    availbaleItems?.itemsAvailable?.aiCallSecond,
    pcClient,
  ]);

  useEffect(() => {
    const unsubscribe = navigation.addListener(
      'beforeRemove',
      handleCleanupBeforeRemove
    );
    return unsubscribe;
  }, [handleCleanupBeforeRemove, navigation]);

  const { top, bottom } = useSafeAreaInsets();
  const getGradientContainerStyle = useCallback(
    () => ({
      ...styles.callScreenGradientContainer,
      paddingTop: Math.max(top, 60),
      paddingBottom: bottom,
    }),
    [top, bottom]
  );
  const getBottomContainerStyle = useCallback(
    () => ({
      ...styles.callScreenBottomContainer,
      paddingBottom: Math.max(52, bottom),
    }),
    [bottom]
  );
  const getCallStatusText = useCallback(
    (status: CallStatus) => {
      if (isCallLimitExausted) {
        return '';
      }
      if (status === 'connected' && isMicMuted) {
        return 'Mic is off';
      }
      switch (status) {
        case 'disconnected':
          return '';
        case 'connecting':
          return 'Connecting...';
        case 'connected':
          if (isBotSpeaking) {
            return '';
          }
          return '👂🏻 Listening! speak now';
        case 'disconnecting':
          return 'Disconnecting...';
        default:
          return '';
      }
    },
    [isBotSpeaking, isMicMuted, isCallLimitExausted]
  );

  const isTogglingMic = useRef(false);
  const toggleMicrophone = useCallback(async () => {
    if (callStatus === 'connected' && !isTogglingMic.current) {
      try {
        isTogglingMic.current = true;
        const newMutedState = !isMicMuted;
        pcClientRef.current?.enableMic(!newMutedState);
        setIsMicMuted(newMutedState);
        setTimeout(() => {
          isTogglingMic.current = false;
        }, 300);
      } catch (error) {
        console.error('>>Error toggling microphone:', error);
        isTogglingMic.current = false;
      }
    }
  }, [callStatus, isMicMuted]);

  const getMicIcon = useCallback(() => {
    if (isMicMuted && isCallLimitExausted) {
      return (
        <TouchableOpacity
          disabled
          hitSlop={32}
          style={styles.callScreenMicButton}
        >
          <MikeIcon color={colors.typography.onyx} size={dimensions[6]} />
        </TouchableOpacity>
      );
    } else if (isMicMuted) {
      return (
        <TouchableOpacity
          hitSlop={32}
          style={styles.callScreenMicButton}
          onPress={toggleMicrophone}
        >
          <MikeOff
            color={colors.semantics.cinnamonRedRed_1}
            size={dimensions[6]}
          />
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity
          disabled={callStatus !== 'connected'}
          hitSlop={32}
          style={styles.callScreenMicButton}
          onPress={toggleMicrophone}
        >
          <MikeIcon
            size={dimensions[6]}
            color={
              callStatus === 'connected'
                ? colors.common.white
                : colors.typography.onyx
            }
          />
        </TouchableOpacity>
      );
    }
  }, [callStatus, isCallLimitExausted, isMicMuted, toggleMicrophone]);

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        setTimeout(async () => {
          setIsCallLimitExausted(false);
          setIsMicMuted(false);
          pcClientRef.current?.enableMic(true);
          isConnectedSoundPlayedRef.current = false;
          sessionStartedRefCurrent.current = true;
          purchasedProductRef.current = false;
          await startSession();
        }, 1000);
      } else {
        navigation.goBack();
      }
    },
    [navigation, startSession]
  );

  return (
    <LinearGradient
      colors={CALL_SCREEN_LINEAR_GRADIENT_PROPS.colors}
      end={CALL_SCREEN_LINEAR_GRADIENT_PROPS.end}
      start={CALL_SCREEN_LINEAR_GRADIENT_PROPS.start}
      style={getGradientContainerStyle()}
    >
      <View style={styles.callScreenHeaderContainer}>
        <StyledText style={styles.callScreenHeaderText} variant="h3">
          {selectedAgent.personalityDetails.personaType} {' - '}{' '}
          {selectedAgent.personaName}
        </StyledText>
        {callStatus === 'connected' && !isCallLimitExausted && (
          <CallTimer callStatus={callStatus} />
        )}
        {isCallLimitExausted ? (
          <StyledText style={styles.callScreenCallTimerText}>
            on hold
          </StyledText>
        ) : null}
      </View>
      <View style={styles.callScreenLottieContainer}>
        <AnimatedLottieView
          autoPlay
          loop
          style={styles.callScreenLottieView}
          source={{
            uri: isCallLimitExausted
              ? ''
              : isBotSpeaking
              ? SPEAKING_LOTTIE
              : LISTNING_LOTTIE,
          }}
        />
        <FastImage
          source={{ uri: selectedAgent.personaImage }}
          style={styles.callScreenPersonaImage}
        />
        {!!isCallLimitExausted && (
          <View style={{ marginTop: -dimensions[4] }}>
            <HoldFilledIcon />
          </View>
        )}
      </View>
      {isCallLimitExausted ? (
        <CallTimeEnded
          buttonLabel="Extend the call"
          hasFreeCallSeconds={selectedAgent.hasFreeCallSeconds}
          infoText=" Call will resume after recharge"
          personaId={selectedAgent?.personaId ?? 0}
          title={'Your talk-time is over. Buy more mins to keep talking.'}
          icon={
            <WarningIcon
              color={colors.semantics.cinnamonRedRed_1}
              size={dimensions[6]}
            />
          }
          infoIcon={
            <InfoIcon
              color={colors.typography.blueDisabled_2}
              size={dimensions[3]}
            />
          }
          onExtendCall={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.AIBotLimitExhaustion,
              eventName: 'CTA Clicked',
              properties: {
                persona_id: selectedAgent?.personaId ?? 0,
                cta: 'extend_call',
                screen_ab_exp_name: 'ai_companion_monetisation_experiment',
                screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                  ? 'A'
                  : 'B',
                screen_ab_platform: 'Growthbook',
                bot_language: selectedLanguageRef.current,
              },
            });
            purchasedProductRef.current = true;
            navigation.navigate('Monetization', {
              screen: 'AICallTemplateScreen',
              params: {
                groupType: 'AI_CALL_SECOND',
                isSwipeable: false,
                onSuccess: onSuccessAIPlans,
                source: 'Ongoing Call',
              },
            });
          }}
        />
      ) : (
        !!subtitle.length && (
          <ScrollView
            ref={subtitleScrollRef}
            contentContainerStyle={styles.callScreenSubtitleContentContainer}
            showsVerticalScrollIndicator={false}
            style={[styles.callScreenSubtitleContainer, { maxHeight: 75 }]}
          >
            <StyledText style={styles.callScreenSubtitleText} variant="b1-m">
              {subtitle}
            </StyledText>
          </ScrollView>
        )
      )}
      <View style={getBottomContainerStyle()}>
        {
          <StyledText style={styles.callScreenStatusText} variant={'b-ultra'}>
            {getCallStatusText(callStatus)}
          </StyledText>
        }
        <View style={styles.callScreenControlsRow}>
          {getMicIcon()}
          {!isInternetReachable && !isCallLimitExausted ? (
            <StyledText
              style={styles.callScreenNoInternetText}
              variant={'b2-m'}
            >
              No internet
            </StyledText>
          ) : (
            !!isBotSpeaking &&
            !isCallLimitExausted && (
              <TouchableOpacity
                style={styles.callScreenInterruptButton}
                onPress={() => {
                  // Unmute mic so VAD picks up any sound and interrupts the bot naturally
                  pcClientRef.current?.enableMic(true);
                  setIsMicMuted(false);
                  setSubtitle('');
                  pcClientRef.current?.sendText('stop');
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.AIBotV2,
                    eventName: 'Tap to interrupt',
                    properties: {
                      persona_id: selectedAgent?.personaId ?? '',
                      voice_agent_id:
                        selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
                      screen_ab_exp_name:
                        'ai_companion_monetisation_experiment',
                      screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                        ? 'A'
                        : 'B',
                      screen_ab_platform: 'Growthbook',
                      bot_language: selectedLanguageRef.current,
                    },
                  });
                }}
              >
                <StyledText
                  style={styles.callScreenInterruptButtonText}
                  variant="b2-m"
                >
                  {'Tap to interrupt'}
                </StyledText>
              </TouchableOpacity>
            )
          )}
          <TouchableOpacity
            hitSlop={32}
            style={styles.callScreenEndCallButton}
            onPress={() => {
              if (isCallLimitExausted) {
                navigation.navigate('Monetization', {
                  screen: 'AICallTemplateScreen',
                  params: {
                    groupType: 'AI_CALL_SECOND',
                    isSwipeable: false,
                    onSuccess: onSuccessAIPlans,
                    source: 'Ongoing Call',
                  },
                });
                return;
              }
              navigation.goBack();
            }}
          >
            <CallIcon
              color={colors.semantics.cinnamonRedRed_1}
              size={dimensions[6]}
            />
          </TouchableOpacity>
        </View>
      </View>
      <Modal transparent visible={isLanguageSelectionModalVisible}>
        <LanguageSelectionModal
          onSelectLanguage={(language) => {
            console.log('=> language =>', language);
            setIsLanguageSelectionModalVisible(false);
          }}
        />
      </Modal>
    </LinearGradient>
  );
};

const CallScreen = () => {
  return <CallScreenContent />;
};

export default CallScreen;
