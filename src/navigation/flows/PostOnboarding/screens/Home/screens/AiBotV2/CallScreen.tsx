import { CallIcon, MikeIcon, MikeOff, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { ElevenLabsProvider, useConversation } from '@elevenlabs/react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { WINDOW_WIDTH } from '@gorhom/bottom-sheet';
import { useAIBotV2Personas } from '@hooks';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, Platform, TouchableOpacity, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CALL_ENDED_FEEDBACK_TOAST_EVENT,
  CALL_SCREEN_LINEAR_GRADIENT_PROPS,
  LISTNING_LOTTIE,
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
  const [subtitle, setSubtitle] = useState('');
  const subtitleTimeoutRef = useRef<number | undefined>(undefined);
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
  const [soundsLoaded, setSoundsLoaded] = useState(false);
  const soundObjects = useRef<{
    ringing?: Audio.Sound;
    connected?: Audio.Sound;
    disconnected?: Audio.Sound;
  }>({});

  useEffect(() => {
    const loadSounds = async () => {
      try {
        console.log('>>Loading sound files...');

        const { sound: ringing } = await Audio.Sound.createAsync(ringingSound, {
          shouldPlay: false,
          isLooping: true,
          volume: 1.0,
        });
        console.log('>>LoadingRinging sound loaded:', ringing !== null);

        const { sound: connected } = await Audio.Sound.createAsync(
          connectedSound,
          { shouldPlay: false, volume: 1.0 }
        );
        console.log('>>LoadingConnected sound loaded:', connected !== null);

        const { sound: disconnected } = await Audio.Sound.createAsync(
          disconnectedSound,
          { shouldPlay: false, volume: 1.0 }
        );
        console.log(
          '>>LoadingDisconnected sound loaded:',
          disconnected !== null
        );

        soundObjects.current = {
          ringing,
          connected,
          disconnected,
        };

        // Verify all sounds are actually loaded
        const ringStatus = await ringing.getStatusAsync();
        const connStatus = await connected.getStatusAsync();
        const discStatus = await disconnected.getStatusAsync();

        console.log('>>LoadingSound statuses:', {
          ringing: ringStatus.isLoaded,
          connected: connStatus.isLoaded,
          disconnected: discStatus.isLoaded,
        });

        setSoundsLoaded(true);
        console.log('>>LoadingAll sounds loaded successfully');
      } catch (error) {
        console.error('>>LoadingError loading sound files:', error);
        setSoundsLoaded(false);
      }
    };

    loadSounds();
  }, []);

  const handleAgentMessage = useCallback((fullText: string) => {
    // Clear any existing timeout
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
      console.log('>>Conversation status changed:', prop.status);
    },
    []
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
    onMessage,
    onError,
    onModeChange,
    onStatusChange,
    onCanSendFeedbackChange,
    onUnhandledClientToolCall,
  });

  const previousStatusRef = useRef<typeof conversation.status>('disconnected');
  useEffect(() => {
    if (!soundsLoaded) {
      console.log(
        '>>Sounds not loaded yet, skipping playback. Status:',
        conversation.status
      );
      return;
    }

    console.log(
      '>>Sound effect triggered. Status:',
      conversation.status,
      'Sounds loaded:',
      soundsLoaded
    );

    const playSound = async (soundKey: keyof typeof soundObjects.current) => {
      try {
        const sound = soundObjects.current[soundKey];
        if (!sound) {
          console.log(`>>Sound ${soundKey} not available`);
          return;
        }
        const status = await sound.getStatusAsync();

        if (!status.isLoaded) {
          console.log(`>>Sound ${soundKey} is not loaded, skipping`);
          return;
        }

        console.log(`>>Sound ${soundKey} status before play:`, status);

        if (status.isPlaying) {
          await sound.stopAsync();
        }

        await sound.setPositionAsync(0);
        await sound.setVolumeAsync(1.0);
        await sound.playAsync();
        console.log(`>>Sound ${soundKey} playing successfully`);
      } catch (error) {
        console.log(`>>Could not play ${soundKey} sound:`, error);
      }
    };

    const stopSound = async (soundKey: keyof typeof soundObjects.current) => {
      try {
        const sound = soundObjects.current[soundKey];
        if (!sound) {
          return;
        }

        const status = await sound.getStatusAsync();
        if (status.isLoaded && status.isPlaying) {
          console.log(`>>Stopping sound: ${soundKey}`);
          await sound.stopAsync();
        }
      } catch (error) {
        // Silently ignore if player doesn't exist - it's already stopped/cleaned up
        console.log(`>>Sound ${soundKey} already stopped or cleaned up`);
      }
    };
    if (previousStatusRef.current !== conversation.status) {
      const previousStatus = previousStatusRef.current;
      const currentStatus = conversation.status;

      console.log(
        `>>Call status changed: ${previousStatus} -> ${currentStatus}`
      );

      if (currentStatus === 'connecting') {
        playSound('ringing');
      } else if (currentStatus === 'connected') {
        // Stop ringing immediately when connected
        // Don't play connected sound to avoid conflict with AI voice
        stopSound('ringing');
      } else if (
        currentStatus === 'disconnected' &&
        previousStatus !== 'disconnected'
      ) {
        // Stop any playing sounds and play disconnected sound
        stopSound('ringing');
        stopSound('connected');
        // playSound('disconnected');
      }

      previousStatusRef.current = currentStatus;
    }
  }, [conversation.status, soundsLoaded]);

  useEffect(() => {
    if (sessionStarted) {
      console.log('>>Session already started, skipping');
      return;
    }

    const requestMicrophonePermission = async () => {
      try {
        const { status: existingStatus } = await Audio.getPermissionsAsync();

        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
          const { status } = await Audio.requestPermissionsAsync();
          finalStatus = status;
        }

        if (finalStatus === 'granted') {
          console.log('Microphone permission granted');
          sessionStarted = true;
          await conversation.startSession({
            agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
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

    requestMicrophonePermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const handleCleanupBeforeRemove = useCallback(async () => {
    try {
      // Clear subtitle timeout
      if (subtitleTimeoutRef.current) {
        clearTimeout(subtitleTimeoutRef.current);
      }
      conversation.endSession();
      const disconnectedSound = soundObjects.current.disconnected;
      if (disconnectedSound && soundsLoaded) {
        await disconnectedSound.setPositionAsync(0);
        await disconnectedSound.playAsync();

        const status = await disconnectedSound.getStatusAsync();
        if (status.isLoaded && status.durationMillis) {
          const waitTime = Math.min(status.durationMillis, 1500);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }
      EventRegister.emit(CALL_ENDED_FEEDBACK_TOAST_EVENT);
      await disconnectedSound?.stopAsync?.();
      const sounds = Object.entries(soundObjects.current);
      for (const [key, sound] of sounds) {
        if (key !== 'disconnected' && sound) {
          const status = await sound.getStatusAsync();
          if (status.isLoaded && status.isPlaying) {
            await sound.stopAsync();
          }
        }
      }
    } catch (error) {
      console.error('>>Error cleaning up before remove:', error);
    }
  }, [conversation, soundsLoaded]);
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
          return 'Disconnected';
        case 'connecting':
          return 'Connecting...';
        case 'connected':
          return '👂🏻 Listening! speak now';
        case 'disconnecting':
          return 'Disconnecting...';
        default:
          return '';
      }
    },
    [isMicMuted]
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
        <View
          style={{
            backgroundColor: colors.typography.vampireBlack,
            padding: dimensions[4],
            borderRadius: borderRadii.md,
            marginTop: dimensions[5],
            marginHorizontal: dimensions[4],
          }}
        >
          <StyledText style={{ color: colors.common.white }} variant="b2-m">
            {subtitle}
          </StyledText>
        </View>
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
        {!conversation.isSpeaking && (
          <StyledText
            style={{ color: colors.common.white, textAlign: 'center' }}
            variant={'b-ultra'}
          >
            {getCallStatusText(conversation.status)}
          </StyledText>
        )}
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
          {!!conversation.isSpeaking && (
            <TouchableOpacity
              style={{
                borderRadius: borderRadii.md,
                backgroundColor: colors.background.iconGreyBackground,
                paddingHorizontal: dimensions[4],
                paddingVertical: dimensions[2],
              }}
              onPress={() => conversation.sendUserMessage('stop talking')}
            >
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="b2-m"
              >
                {'Tap to interrupt'}
              </StyledText>
            </TouchableOpacity>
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
