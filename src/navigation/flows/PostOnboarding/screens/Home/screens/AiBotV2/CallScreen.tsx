import { CallIcon, MikeIcon, MikeOff, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { ElevenLabsProvider, useConversation } from '@elevenlabs/react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { WINDOW_WIDTH } from '@gorhom/bottom-sheet';
import { useAIBotV2Personas } from '@hooks';
import { useSound } from '@hooks/useSound';
import { AnalyticsManager, EventEnum } from '@managers';
import NetInfo from '@react-native-community/netinfo';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { primitiveStorage } from '@storage';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  AppStateStatus,
  Linking,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TwoLineStreamingText } from './components';
import {
  CALL_ENDED_FEEDBACK_TOAST_EVENT,
  CALL_SCREEN_LINEAR_GRADIENT_PROPS,
  LISTNING_LOTTIE,
  RECENTLY_CALLED_KEY,
  SPEAKING_LOTTIE,
} from './constants';
import { AIBotV2StackParamList } from './types';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ringingSound = require('@assets/sounds/Ringing.mp3');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const connectedSound = require('@assets/sounds/call_connected.mp3');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const disconnectedSound = require('@assets/sounds/call_disconnected.mp3');

let sessionStarted = false;

const CallTimer = React.memo(
  ({
    callStatus,
  }: {
    callStatus: 'connected' | 'disconnected' | 'connecting' | 'disconnecting';
  }) => {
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
      <StyledText
        variant="b1"
        style={{
          color: colors.divider.dividerBlueDiv,
          marginTop: dimensions[2.5],
        }}
      >
        {formatCallDuration(callDuration)}
      </StyledText>
    );
  }
);

CallTimer.displayName = 'CallTimer';

const CallScreenContent = () => {
  const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [appState, setAppState] = useState<AppStateStatus>('active');
  const prevAppStateRef = useRef<AppStateStatus>('active');
  const isConnectedAtleastOnceRef = useRef(false);
  const [subtitle, setSubtitle] = useState('');
  const subtitleTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const fullMessageRef = useRef('');
  const chunkIndexRef = useRef(0);
  const isDisplayingChunksRef = useRef(false);
  const { data: personaScreenData = [] } = useAIBotV2Personas({});
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const route = useRoute<RouteProp<AIBotV2StackParamList, 'CallScreen'>>();
  const { selectedAgentIndex } = route.params;
  const selectedAgent = personaScreenData[selectedAgentIndex];
  const hasShownAlert = useRef(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const { play, stop } = useSound({ enabled: isInternetReachable });
  const handleAgentMessage = useCallback((fullText: string) => {
    if (subtitleTimeoutRef.current) {
      clearTimeout(subtitleTimeoutRef.current);
    }

    fullMessageRef.current = fullText;
    isDisplayingChunksRef.current = true;

    // Split text into chunks (approximately 2 lines worth of words)
    const words = fullText.split(' ');
    const wordsPerChunk = 15; // Approximately 2 lines worth of words
    const chunks: string[] = [];

    // Create chunks
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      const chunk = words.slice(i, i + wordsPerChunk).join(' ');
      chunks.push(chunk);
    }

    // Display chunks progressively with timing based on speech
    const displayChunk = (index: number) => {
      if (index >= chunks.length) {
        isDisplayingChunksRef.current = false;
        subtitleTimeoutRef.current = setTimeout(() => {
          setSubtitle('');
        }, 2000);
        return;
      }

      const currentChunk = chunks[index];
      console.log('>>Current chunk:', currentChunk);
      setSubtitle(currentChunk);

      // Estimate timing based on text length and speech rate
      // Adjust these values based on agent's speech speed
      const wordsInChunk = currentChunk.split(' ').length;
      const estimatedDuration = wordsInChunk * 300 + 200;
      subtitleTimeoutRef.current = setTimeout(() => {
        displayChunk(index + 1);
      }, estimatedDuration);
    };

    chunkIndexRef.current = 0;
    displayChunk(0);
  }, []);

  const onConnect = useCallback((props: { conversationId: string }) => {
    console.log('>>Connected to conversation:', props.conversationId);
    setIsMicMuted(false);
  }, []);

  const onDisconnect = useCallback(() => {
    console.log('>>Disconnected from conversation');
    sessionStarted = false;
    setIsMicMuted(false);
  }, []);
  const onMessage = useCallback(
    (props: { message: string; source: 'user' | 'ai' }) => {
      if (props.source === 'ai') {
        // Handle agent response for progressive subtitles
        handleAgentMessage(props.message);
      } else {
        // User is speaking, clear subtitles
        if (subtitleTimeoutRef.current) {
          clearTimeout(subtitleTimeoutRef.current);
        }
        isDisplayingChunksRef.current = false;
      }
    },
    [handleAgentMessage]
  );

  const onError = useCallback((message: string, context?: unknown) => {
    console.error('>>Conversation error:', message, context);
  }, []);

  const lastModeRef = useRef<'speaking' | 'listening'>('listening');

  const onModeChange = useCallback(
    (prop: { mode: 'speaking' | 'listening' }) => {
      if (lastModeRef.current !== prop.mode) {
        console.log('>>Conversation mode changed:', prop.mode);
        lastModeRef.current = prop.mode;

        if (prop.mode === 'speaking') {
          // Agent started speaking - prepare for subtitles
          console.log('🎤 Agent started speaking');
        } else {
          // Agent stopped speaking
          // Don't clear timeout if we're still displaying chunks
          // The chunks will handle clearing the subtitle after they finish
          if (!isDisplayingChunksRef.current && subtitleTimeoutRef.current) {
            clearTimeout(subtitleTimeoutRef.current);
            subtitleTimeoutRef.current = setTimeout(() => {
              setSubtitle('');
            }, 2000);
          }
        }
      }
    },
    []
  );

  const onStatusChange = useCallback(
    (prop: {
      status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting';
    }) => {
      if (prop.status === 'connecting') {
        play(ringingSound);
      } else if (prop.status === 'connected') {
        // stop().then(() => {
        //   play(connectedSound);
        // });
      } else if (prop.status === 'disconnected') {
        play(disconnectedSound);
      }
    },
    [play]
  );

  const onCanSendFeedbackChange = useCallback(
    (prop: { canSendFeedback: boolean }) => {
      console.log('>>Can send feedback changed:', prop.canSendFeedback);
    },
    []
  );

  const onUnhandledClientToolCall = useCallback((params: unknown) => {
    console.log('>>Unhandled client tool call:', params);
  }, []);

  const conversation = useConversation({
    onConnect,
    onDisconnect,
    onMessage: onMessage,
    onError,
    onModeChange,
    onStatusChange,
    onCanSendFeedbackChange,
    onUnhandledClientToolCall,
    onAgentChatResponsePart: (props) => {
      console.log('>>onAgentChatResponsePart', props);
    },
  });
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
  const isConnectedSoundPlayedRef = useRef(false);
  useEffect(() => {
    if (conversation.status === 'connected') {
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
          },
        });
      }
    }
  }, [
    conversation.status,
    play,
    selectedAgent?.personaId,
    selectedAgent.voiceAgentDetails?.voiceAgentId,
    stop,
  ]);

  useEffect(() => {
    if (sessionStarted) {
      console.log('>>Session already started, skipping');
      return;
    }

    const requestMicrophonePermission = async () => {
      try {
        const { status: existingStatus } = await Audio.getPermissionsAsync();

        const finalStatus = existingStatus;
        if (finalStatus === 'granted') {
          sessionStarted = true;
          await conversation.startSession({
            agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
          });
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIBotV2,
            eventName: 'Microphone permission granted',
            properties: {
              persona_id: selectedAgent?.personaId ?? '',
              voice_agent_id:
                selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
            },
          });
        } else {
          if (!hasShownAlert.current) {
            hasShownAlert.current = true;
            showPermissionDeniedAlert();
          }
        }
      } catch (error) {
        console.error('Error requesting microphone permission:', error);
        sessionStarted = false;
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
      if (isInternetReachable) {
        requestMicrophonePermission();
      } else {
        sessionStarted = false;
        conversation.endSession();
      }
    }, 1000);
    return () => {
      if (sessionStartedRef.current) {
        clearTimeout(sessionStartedRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInternetReachable]);

  useEffect(() => {
    const prevAppState = prevAppStateRef.current;
    const isTransitioningToActive =
      prevAppState !== 'active' && appState === 'active';

    if (isTransitioningToActive) {
      conversation.setMicMuted(false);
      conversation.startSession({
        agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
      });
    } else if (appState !== 'active') {
      conversation.setMicMuted(true);
      conversation.endSession();
    }

    prevAppStateRef.current = appState;
  }, [appState, conversation, selectedAgent?.voiceAgentDetails?.voiceAgentId]);
  const handleCleanupBeforeRemove = useCallback(async () => {
    try {
      if (subtitleTimeoutRef.current) {
        clearTimeout(subtitleTimeoutRef.current);
      }
      conversation.endSession();
      if (isConnectedAtleastOnceRef.current) {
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
        },
      });
    } catch (error) {
      console.error(
        '>>Error cleaning up before remove:',
        error,
        selectedAgent.voiceAgentDetails?.voiceAgentId
      );
    }
  }, [
    conversation,
    stop,
    selectedAgent?.personaId,
    selectedAgent.voiceAgentDetails?.voiceAgentId,
  ]);
  useEffect(() => {
    const unsubscribe = navigation.addListener(
      'beforeRemove',
      handleCleanupBeforeRemove
    );

    return unsubscribe;
  }, [handleCleanupBeforeRemove, navigation]);

  const { top, bottom } = useSafeAreaInsets();
  const getCallStatusText = useCallback(
    (status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting') => {
      if (status === 'connected' && isMicMuted) {
        return 'Mic is off';
      }
      switch (status) {
        case 'disconnected':
          return '';
        case 'connecting':
          return 'Connecting...';
        case 'connected':
          if (conversation.isSpeaking) {
            return '';
          }
          return '👂🏻 Listening! speak now';
        case 'disconnecting':
          return 'Disconnecting...';
        default:
          return '';
      }
    },
    [conversation.isSpeaking, isMicMuted]
  );
  const isTogglingMic = useRef(false);
  const toggleMicrophone = useCallback(async () => {
    if (conversation.status === 'connected' && !isTogglingMic.current) {
      try {
        isTogglingMic.current = true;
        const newMutedState = !isMicMuted;
        conversation.setMicMuted(newMutedState);
        setIsMicMuted(newMutedState);
        setTimeout(() => {
          isTogglingMic.current = false;
        }, 300);
      } catch (error) {
        console.error('>>Error toggling microphone:', error);
        isTogglingMic.current = false;
      }
    }
  }, [conversation, isMicMuted]);
  useEffect(() => {
    if (conversation.status === 'connected') {
      isConnectedAtleastOnceRef.current = true;
    }
  }, [conversation.status]);
  return (
    <LinearGradient
      colors={CALL_SCREEN_LINEAR_GRADIENT_PROPS.colors}
      end={CALL_SCREEN_LINEAR_GRADIENT_PROPS.end}
      start={CALL_SCREEN_LINEAR_GRADIENT_PROPS.start}
      style={{
        flex: 1,
        paddingTop: Math.max(top, 60),
        paddingBottom: bottom,
      }}
    >
      <View
        style={{
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: dimensions[3],
        }}
      >
        <StyledText style={{ color: colors.common.white }} variant="h3">
          {selectedAgent.personalityDetails.personaType} {' - '}{' '}
          {selectedAgent.personaName}
        </StyledText>
        {conversation.status === 'connected' && (
          <CallTimer callStatus={conversation.status} />
        )}
      </View>
      <View
        style={{
          alignSelf: 'center',
          width: WINDOW_WIDTH * 0.85,
          aspectRatio: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AnimatedLottieView
          autoPlay
          loop
          source={{
            uri: conversation.isSpeaking ? SPEAKING_LOTTIE : LISTNING_LOTTIE,
          }}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        />
        <FastImage
          source={{ uri: selectedAgent.personaImage }}
          style={{
            width: 108,
            height: 108,
            borderRadius: borderRadii.full,
          }}
        />
      </View>
      {!!subtitle.length && (
        <TwoLineStreamingText
          delay={200}
          subtitle={subtitle}
          textStyle={{ color: colors.common.white }}
          containerStyle={{
            backgroundColor: colors.typography.vampireBlack,
            padding: dimensions[4],
            borderRadius: borderRadii.md,
            marginTop: dimensions[5],
            marginHorizontal: dimensions[4],
          }}
        />
      )}
      <View
        style={{
          paddingHorizontal: dimensions[4],
          paddingBottom: Math.max(52, bottom),
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
        }}
      >
        {
          <StyledText
            style={{ color: colors.common.white, textAlign: 'center' }}
            variant={'b-ultra'}
          >
            {getCallStatusText(conversation.status)}
          </StyledText>
        }
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: dimensions[11],
            paddingHorizontal: dimensions[4],
          }}
        >
          {isMicMuted ? (
            <TouchableOpacity
              hitSlop={32}
              style={{
                padding: dimensions[4],
                borderRadius: borderRadii.full,
                backgroundColor: colors.background.iconGreyBackground,
              }}
              onPress={toggleMicrophone}
            >
              <MikeOff
                color={colors.semantics.cinnamonRedRed_1}
                size={dimensions[6]}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              disabled={conversation.status !== 'connected'}
              hitSlop={32}
              style={{
                padding: dimensions[4],
                borderRadius: borderRadii.full,
                backgroundColor: colors.background.iconGreyBackground,
              }}
              onPress={toggleMicrophone}
            >
              <MikeIcon
                size={dimensions[6]}
                color={
                  conversation.status === 'connected'
                    ? colors.common.white
                    : colors.typography.onyx
                }
              />
            </TouchableOpacity>
          )}
          {!isInternetReachable ? (
            <StyledText
              variant={'b2-m'}
              style={{
                color: colors.semantics.cinnamonRedRed_1,
                textAlign: 'center',
              }}
            >
              No internet
            </StyledText>
          ) : (
            !!conversation.isSpeaking && (
              <TouchableOpacity
                style={{
                  borderRadius: borderRadii.md,
                  backgroundColor: colors.background.iconGreyBackground,
                  paddingHorizontal: dimensions[4],
                  paddingVertical: dimensions[2],
                }}
                onPress={() => {
                  conversation.sendUserMessage('stop talking');
                  setSubtitle('');
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.AIBotV2,
                    eventName: 'Tap to interrupt',
                    properties: {
                      persona_id: selectedAgent?.personaId ?? '',
                      voice_agent_id:
                        selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
                    },
                  });
                }}
              >
                <StyledText
                  style={{ color: colors.background.tidalGreen }}
                  variant="b2-m"
                >
                  {'Tap to interrupt'}
                </StyledText>
              </TouchableOpacity>
            )
          )}
          <TouchableOpacity
            hitSlop={32}
            style={{
              padding: dimensions[4],
              borderRadius: borderRadii.full,
              backgroundColor: colors.background.iconGreyBackground,
            }}
            onPress={navigation.goBack}
          >
            <CallIcon
              color={colors.semantics.cinnamonRedRed_1}
              size={dimensions[6]}
            />
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

const CallScreen = () => {
  return (
    <ElevenLabsProvider>
      <CallScreenContent />
    </ElevenLabsProvider>
  );
};

export default CallScreen;
