// import {
//   Alert,
//   AppState,
//   AppStateStatus,
//   Linking,
//   Modal,
//   Platform,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { AnalyticsManager, EventEnum } from '@managers';
// import {
//   AvailableItemsQueryData,
//   useAIBotV2Personas,
//   useEndAIBotCallMutation,
//   useFetchAvailableItems,
//   useFetchInitData,
//   useStartAIBotCallMutation,
//   useUserDetailsQuery,
// } from '@hooks';
// import {
//   CALL_ENDED_FEEDBACK_TOAST_EVENT,
//   CALL_SCREEN_LINEAR_GRADIENT_PROPS,
//   LISTNING_LOTTIE,
//   RECENTLY_CALLED_KEY,
//   SELECTED_LANDUAGE_AI_COMPANION_KEY,
//   SPEAKING_LOTTIE,
// } from './constants';
// import {
//   CallIcon,
//   HoldFilledIcon,
//   InfoIcon,
//   MikeIcon,
//   MikeOff,
//   StyledText,
//   WarningIcon,
// } from '@components';
// import { CallTimeEnded, TwoLineStreamingText } from './components';
// import {
//   ConversationConfig,
//   ElevenLabsProvider,
//   useConversation,
// } from '@elevenlabs/react-native';
// import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
// import { colors, dimensions } from '@foundation';

import { View } from 'react-native';

// import { AIBotV2StackParamList } from './types';
// import AnimatedLottieView from 'lottie-react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Audio } from 'expo-av';
// import { EventRegister } from 'react-native-event-listeners';
// import FastImage from '@d11/react-native-fast-image';
// import LanguageSelectionModal from './components/LanguageSelectionModal';
// import { LinearGradient } from 'expo-linear-gradient';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import NetInfo from '@react-native-community/netinfo';
// import { QueryKeyGenerator } from '@utils';
// import { queryClient } from '@providers';
// import { styles } from './styles';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useSound } from '@hooks/useSound';

// // eslint-disable-next-line @typescript-eslint/no-var-requires
// const ringingSound = require('@assets/sounds/Ringing.mp3');
// // eslint-disable-next-line @typescript-eslint/no-var-requires
// const connectedSound = require('@assets/sounds/call_connected.mp3');
// // eslint-disable-next-line @typescript-eslint/no-var-requires
// const disconnectedSound = require('@assets/sounds/call_disconnected.mp3');
// let INITIAL_CONTEXT_SENT = false;
// let sessionStarted = false;

// const CallTimer = React.memo(
//   ({
//     callStatus,
//   }: {
//     callStatus: 'connected' | 'disconnected' | 'connecting' | 'disconnecting';
//   }) => {
//     const [callDuration, setCallDuration] = useState(0);
//     const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

//     useEffect(() => {
//       if (callStatus === 'connected') {
//         setCallDuration(0);
//         timerRef.current = setInterval(() => {
//           setCallDuration((prev) => prev + 1);
//         }, 1000);
//       } else {
//         if (timerRef.current) {
//           clearInterval(timerRef.current);
//           timerRef.current = null;
//         }
//       }

//       return () => {
//         if (timerRef.current) {
//           clearInterval(timerRef.current);
//           timerRef.current = null;
//         }
//       };
//     }, [callStatus]);
//     const formatCallDuration = useCallback((seconds: number) => {
//       const mins = Math.floor(seconds / 60);
//       const secs = seconds % 60;
//       return `${mins.toString().padStart(2, '0')}:${secs
//         .toString()
//         .padStart(2, '0')}`;
//     }, []);

//     return (
//       <StyledText style={styles.callScreenCallTimerText} variant="b1">
//         {formatCallDuration(callDuration)}
//       </StyledText>
//     );
//   }
// );

// CallTimer.displayName = 'CallTimer';

// const CallScreenContent = () => {
//   const purchasedProductRef = useRef<boolean>(false);
//   const [isInternetReachable, setIsInternetReachable] = useState(true);
//   const [appState, setAppState] = useState<AppStateStatus>('active');
//   const prevAppStateRef = useRef<AppStateStatus>('active');
//   const isConnectedAtleastOnceRef = useRef(false);
//   const [subtitle, setSubtitle] = useState('');
//   const startTime = useRef<number>(0);
//   const initialAvailableCallDurationInSecondsRef = useRef<number>(0);
//   const subtitleTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
//     undefined
//   );
//   const backgroundTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
//     null
//   );
//   const { data: initData } = useFetchInitData();
//   const hasHandledLimitExhaustionRef = useRef(false);
//   const hasCalledEndCallMutationRef = useRef(false);
//   const { data: availbaleItems } = useFetchAvailableItems({});
//   const availableCallDuration =
//     availbaleItems?.itemsAvailable.aiCallSecond ?? 0;
//   const [isCallLimitExausted, setIsCallLimitExausted] = useState(
//     availableCallDuration <= 1 && initData?.aiCallStatus === 'PAID'
//   );
//   const [isLanguageSelectionModalVisible, setIsLanguageSelectionModalVisible] =
//     useState(false);

//   useEffect(() => {
//     if (purchasedProductRef.current) {
//       return;
//     }
//     // Check if limit is exhausted based on seconds, not minutes
//     const newIsCallLimitExhausted = availableCallDuration <= 1;
//     setIsCallLimitExausted((prev) => {
//       if (prev !== newIsCallLimitExhausted) {
//         return newIsCallLimitExhausted && initData?.aiCallStatus === 'PAID';
//       }
//       return prev;
//     });
//   }, [availableCallDuration, initData?.aiCallStatus]);

//   // const [language, setLanguage] = useState<string | null>(null);
//   const { data: userData } = useUserDetailsQuery({});
//   const { mutate: startCallMutation } = useStartAIBotCallMutation({});
//   const { mutate: endCallMutation } = useEndAIBotCallMutation({});

//   const fullMessageRef = useRef('');
//   const chunkIndexRef = useRef(0);
//   const isDisplayingChunksRef = useRef(false);
//   const { data: personaScreenData = [] } = useAIBotV2Personas({});
//   const navigation =
//     useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
//   const route = useRoute<RouteProp<AIBotV2StackParamList, 'CallScreen'>>();
//   const { selectedAgentIndex } = route.params;
//   const selectedAgent = personaScreenData[selectedAgentIndex];
//   const hasShownAlert = useRef(false);
//   const [isMicMuted, setIsMicMuted] = useState(false);
//   const { play, stop } = useSound({
//     enabled: isInternetReachable && !isCallLimitExausted,
//   });
//   const selectedLanguageRef = useRef<string>('');
//   useEffect(() => {
//     const handleSelectedLanguage = () => {
//       AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
//         if (value) {
//           selectedLanguageRef.current = value;
//         }
//       });
//     };
//     handleSelectedLanguage();
//   }, []);
//   const handleAgentMessage = useCallback((fullText: string) => {
//     if (subtitleTimeoutRef.current) {
//       clearTimeout(subtitleTimeoutRef.current);
//     }

//     fullMessageRef.current = fullText;
//     isDisplayingChunksRef.current = true;

//     // Split text into chunks (approximately 2 lines worth of words)
//     const words = fullText.split(' ');
//     const wordsPerChunk = 15; // Approximately 2 lines worth of words
//     const chunks: string[] = [];

//     // Create chunks
//     for (let i = 0; i < words.length; i += wordsPerChunk) {
//       const chunk = words.slice(i, i + wordsPerChunk).join(' ');
//       chunks.push(chunk);
//     }

//     // Display chunks progressively with timing based on speech
//     const displayChunk = (index: number) => {
//       if (index >= chunks.length) {
//         isDisplayingChunksRef.current = false;
//         subtitleTimeoutRef.current = setTimeout(() => {
//           setSubtitle('');
//         }, 2000);
//         return;
//       }

//       const currentChunk = chunks[index];
//       console.log('>>Current chunk:', currentChunk);
//       setSubtitle(currentChunk);

//       // Estimate timing based on text length and speech rate
//       // Adjust these values based on agent's speech speed
//       const wordsInChunk = currentChunk.split(' ').length;
//       const estimatedDuration = wordsInChunk * 300 + 200;
//       subtitleTimeoutRef.current = setTimeout(() => {
//         displayChunk(index + 1);
//       }, estimatedDuration);
//     };

//     chunkIndexRef.current = 0;
//     displayChunk(0);
//   }, []);
//   const checkAndUpdateRemainingTime = useCallback(() => {
//     if (startTime.current === 0 || hasHandledLimitExhaustionRef.current) {
//       return;
//     }
//     const endTime = Date.now();
//     const duration = endTime - startTime.current;
//     const durationInSeconds = Math.floor(duration / 1000);
//     const remainingDurationInSeconds =
//       initialAvailableCallDurationInSecondsRef.current - durationInSeconds;
//     queryClient.setQueryData(
//       QueryKeyGenerator.AvailableItems(),
//       (oldData: AvailableItemsQueryData) => {
//         return {
//           ...oldData,
//           itemsAvailable: {
//             ...oldData.itemsAvailable,
//             aiCallSecond: Math.max(remainingDurationInSeconds, 0),
//           },
//         };
//       }
//     );
//   }, []);
//   const isSentPreviousContextPromptRef = useRef(false);
//   const connectionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
//     null
//   );
//   const onConnect = useCallback(
//     (props: { conversationId: string }) => {
//       if (connectionTimeoutRef.current) {
//         clearTimeout(connectionTimeoutRef.current);
//         connectionTimeoutRef.current = null;
//       }
//       startTime.current = Date.now();

//       initialAvailableCallDurationInSecondsRef.current = availableCallDuration;
//       isSentPreviousContextPromptRef.current = false;
//       connectionTimeoutRef.current = setTimeout(() => {
//         checkAndUpdateRemainingTime();
//       }, Math.max(initialAvailableCallDurationInSecondsRef.current - 1, 0) * 1000);
//       // Reset refs for new call
//       hasHandledLimitExhaustionRef.current = false;
//       hasCalledEndCallMutationRef.current = false;
//       primitiveStorage.set(
//         MetaInfoStorageKeys.CallConversationId,
//         props.conversationId
//       );
//       startCallMutation({
//         conversation_id: props.conversationId,
//         persona_id: selectedAgent?.personaId ?? 0,
//       });

//       setIsMicMuted(false);
//     },
//     [
//       availableCallDuration,
//       checkAndUpdateRemainingTime,
//       selectedAgent?.personaId,
//       startCallMutation,
//     ]
//   );
//   const onDisconnect = useCallback(() => {
//     // Prevent duplicate calls to endCallMutation
//     if (hasCalledEndCallMutationRef.current) {
//       return;
//     }
//     hasCalledEndCallMutationRef.current = true;
//     checkAndUpdateRemainingTime();
//     if (connectionTimeoutRef.current) {
//       clearTimeout(connectionTimeoutRef.current);
//       connectionTimeoutRef.current = null;
//     }
//     sessionStarted = false;
//     const conversationId =
//       primitiveStorage.getString(MetaInfoStorageKeys.CallConversationId) ?? '';
//     if (conversationId) {
//       endCallMutation({
//         conversation_id: conversationId,
//         persona_id: selectedAgent?.personaId ?? 0,
//       });
//     }
//     setIsMicMuted(false);
//   }, [endCallMutation, selectedAgent?.personaId, checkAndUpdateRemainingTime]);

//   const onMessage = useCallback(
//     (props: { message: string; source: 'user' | 'ai' }) => {
//       checkAndUpdateRemainingTime();
//       const newMessage = {
//         role: props.source === 'user' ? 'user' : 'agent',
//         message: props.message,
//         timestamp: new Date(),
//       };
//       const storedConversation = primitiveStorage.getString(
//         MetaInfoStorageKeys.PreviousConversationKey +
//           `_${selectedAgent?.personaId}`
//       );
//       if (storedConversation) {
//         const parsedConversation = JSON.parse(storedConversation);
//         parsedConversation.push(newMessage);
//         const last50Messages = parsedConversation.slice(-50);
//         primitiveStorage.set(
//           MetaInfoStorageKeys.PreviousConversationKey +
//             `_${selectedAgent?.personaId}`,
//           JSON.stringify(last50Messages)
//         );
//       } else {
//         primitiveStorage.set(
//           MetaInfoStorageKeys.PreviousConversationKey +
//             `_${selectedAgent?.personaId}`,
//           JSON.stringify([newMessage])
//         );
//       }
//       // const previousContext = primitiveStorage.getString(Media);
//       if (props.source === 'ai') {
//         // Handle agent response for progressive subtitles
//         handleAgentMessage(props.message);
//       } else {
//         // User is speaking, clear subtitles
//         if (subtitleTimeoutRef.current) {
//           clearTimeout(subtitleTimeoutRef.current);
//         }
//         isDisplayingChunksRef.current = false;
//       }
//     },
//     [checkAndUpdateRemainingTime, handleAgentMessage, selectedAgent?.personaId]
//   );

//   const onError = useCallback((message: string, context?: unknown) => {
//     console.error('>>Conversation error:', message, context);
//   }, []);

//   const lastModeRef = useRef<'speaking' | 'listening'>('listening');

//   const onModeChange = useCallback(
//     (prop: { mode: 'speaking' | 'listening' }) => {
//       if (lastModeRef.current !== prop.mode) {
//         console.log('>>Conversation mode changed:', prop.mode);
//         lastModeRef.current = prop.mode;

//         if (prop.mode === 'speaking') {
//           // Agent started speaking - prepare for subtitles
//           console.log('🎤 Agent started speaking');
//         } else {
//           // Agent stopped speaking
//           // Don't clear timeout if we're still displaying chunks
//           // The chunks will handle clearing the subtitle after they finish
//           if (!isDisplayingChunksRef.current && subtitleTimeoutRef.current) {
//             clearTimeout(subtitleTimeoutRef.current);
//             subtitleTimeoutRef.current = setTimeout(() => {
//               setSubtitle('');
//             }, 2000);
//           }
//         }
//       }
//     },
//     []
//   );

//   const onStatusChange = useCallback(
//     (prop: {
//       status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting';
//     }) => {
//       if (prop.status === 'connecting') {
//         play(ringingSound);
//       } else if (prop.status === 'connected') {
//         // stop().then(() => {
//         //   play(connectedSound);
//         // });
//       } else if (prop.status === 'disconnected') {
//         isConnectedAtleastOnceRef.current && play(disconnectedSound);
//       }
//     },
//     [play]
//   );

//   const onCanSendFeedbackChange = useCallback(
//     (prop: { canSendFeedback: boolean }) => {
//       console.log('>>Can send feedback changed:', prop.canSendFeedback);
//     },
//     []
//   );

//   const onUnhandledClientToolCall = useCallback((params: unknown) => {
//     console.log('>>Unhandled client tool call:', params);
//   }, []);

//   const conversation = useConversation({
//     onConnect,
//     onDisconnect,
//     onMessage: onMessage,
//     onError,
//     onModeChange,
//     onStatusChange,
//     onCanSendFeedbackChange,
//     onUnhandledClientToolCall,
//   });

//   useEffect(() => {
//     if (isCallLimitExausted && !hasHandledLimitExhaustionRef.current) {
//       hasHandledLimitExhaustionRef.current = true;
//       conversation.setMicMuted(true);
//       setIsMicMuted(true);
//       conversation.sendUserMessage('stop talking');
//       setSubtitle('');
//       conversation.endSession();
//     }
//   }, [conversation, isCallLimitExausted]);
//   useEffect(() => {
//     const subscription = AppState.addEventListener('change', (state) => {
//       setAppState(state);
//     });
//     return () => {
//       subscription.remove();
//     };
//   }, []);
//   useEffect(() => {
//     const internetListener = NetInfo.addEventListener((state) => {
//       if (state.isInternetReachable === false) {
//         setIsInternetReachable(false);
//       } else {
//         setIsInternetReachable(true);
//       }
//     });
//     return internetListener;
//   }, []);
//   const sessionStartedRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const isConnectedSoundPlayedRef = useRef(false);
//   useEffect(() => {
//     if (conversation.status === 'connected') {
//       if (!isConnectedSoundPlayedRef.current) {
//         stop().then(() => {
//           play(connectedSound);
//         });
//         isConnectedSoundPlayedRef.current = true;
//         AnalyticsManager.logEvent({
//           eventType: EventEnum.AIBotV2,
//           eventName: 'Call Connected',
//           properties: {
//             persona_id: selectedAgent?.personaId ?? '',
//             voice_agent_id: selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
//             screen_ab_exp_name: 'ai_companion_monetisation_experiment',
//             screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
//             screen_ab_platform: 'Growthbook',
//             bot_language: selectedLanguageRef.current,
//           },
//         });
//       }
//     }
//   }, [
//     conversation.status,
//     play,
//     selectedAgent.hasFreeCallSeconds,
//     selectedAgent?.personaId,
//     selectedAgent.voiceAgentDetails?.voiceAgentId,
//     stop,
//   ]);

//   const getContext = useCallback(() => {
//     let structuredPrompt = '';
//     const previousConversation = primitiveStorage.getString(
//       MetaInfoStorageKeys.PreviousConversationKey +
//         `_${selectedAgent?.personaId}`
//     );
//     if (previousConversation) {
//       const parsedConversation = JSON.parse(previousConversation);
//       if (Array.isArray(parsedConversation) && parsedConversation.length > 0) {
//         structuredPrompt = `
//         You are having a conversation with a user. You are to continue the conversation based on the previous conversation.\n
//         Previous conversation:\n${parsedConversation
//           .map(
//             (message: { role: string; message: string; timestamp: Date }) => {
//               const roleLabel = message.role === 'user' ? 'User' : 'Agent';
//               return `${roleLabel}: ${message.message}`;
//             }
//           )
//           .join('\n')}`;
//       }
//     }
//     return structuredPrompt;
//   }, [selectedAgent?.personaId]);
//   useEffect(() => {
//     if (
//       conversation.status === 'connected' &&
//       !isSentPreviousContextPromptRef.current &&
//       !INITIAL_CONTEXT_SENT
//     ) {
//       INITIAL_CONTEXT_SENT = true;
//       isSentPreviousContextPromptRef.current = true;
//       const context = getContext();
//       if (context) {
//         setTimeout(() => {
//           conversation.sendUserMessage(
//             `first greet user in ${
//               selectedLanguageRef.current || 'english'
//             } and respond on the previous context and continue with previous conversation in ${
//               selectedLanguageRef.current
//             }`
//           );
//         }, 500);
//       } else {
//         setTimeout(() => {
//           conversation.sendUserMessage(
//             `first greet user in ${
//               selectedLanguageRef.current || 'english'
//             } and then continue this conversation like new conversation`
//           );
//         }, 500);
//       }
//     }
//   }, [getContext, conversation]);
//   useEffect(() => {
//     if (sessionStarted) {
//       console.log('>>Session already started, skipping');
//       return;
//     }

//     const requestMicrophonePermission = async () => {
//       try {
//         const { status: existingStatus, canAskAgain } =
//           await Audio.getPermissionsAsync();
//         let finalStatus = existingStatus;
//         if (finalStatus !== 'granted' && canAskAgain) {
//           const requestedStatus = await Audio.requestPermissionsAsync();
//           finalStatus = requestedStatus.status;
//         }
//         if (finalStatus === 'granted') {
//           if (isCallLimitExausted) {
//             return;
//           }
//           sessionStarted = true;
//           // if (!language) {
//           //   setIsLanguageSelectionModalVisible(true);
//           //   sessionStarted = false;
//           //   return;
//           // }
//           let language = selectedLanguageRef.current;
//           if (!language) {
//             language =
//               (await AsyncStorage.getItem(
//                 SELECTED_LANDUAGE_AI_COMPANION_KEY
//               )) || 'english';
//           }
//           const otherOptions = {
//             dynamicVariables: {
//               previous_context: getContext(),
//               language: language || 'English',
//             },
//           } as ConversationConfig;
//           const options = {
//             agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
//             userId: userData?.userId?.toString() ?? '',
//             ...otherOptions,
//           } as ConversationConfig;
//           await conversation.startSession(options);
//           AnalyticsManager.logEvent({
//             eventType: EventEnum.AIBotV2,
//             eventName: 'Microphone permission granted',
//             properties: {
//               persona_id: selectedAgent?.personaId ?? '',
//               voice_agent_id:
//                 selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
//               screen_ab_exp_name: 'ai_companion_monetisation_experiment',
//               screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
//                 ? 'A'
//                 : 'B',
//               screen_ab_platform: 'Growthbook',
//               bot_language: selectedLanguageRef.current,
//             },
//           });
//         } else {
//           if (!hasShownAlert.current) {
//             hasShownAlert.current = true;
//             showPermissionDeniedAlert();
//           }
//         }
//       } catch (error) {
//         console.error('Error requesting microphone permission:', error);
//         sessionStarted = false;
//         showPermissionDeniedAlert();
//       }
//     };

//     const showPermissionDeniedAlert = () => {
//       Alert.alert(
//         'Microphone access required',
//         'You must enable microphone access in your settings for voice recognition features',
//         [
//           {
//             text: 'Cancel',
//             style: 'cancel',
//             onPress: () => {
//               if (navigation.canGoBack()) {
//                 navigation.goBack();
//               }
//             },
//           },
//           {
//             text: 'Settings',
//             onPress: async () => {
//               if (Platform.OS === 'ios') {
//                 await Linking.openURL('app-settings:');
//               } else {
//                 await Linking.openSettings();
//               }
//             },
//           },
//         ],
//         { cancelable: false }
//       );
//     };
//     if (sessionStartedRef.current) {
//       clearTimeout(sessionStartedRef.current);
//     }
//     sessionStartedRef.current = setTimeout(() => {
//       if (isInternetReachable) {
//         requestMicrophonePermission();
//       } else {
//         sessionStarted = false;
//         console.log('>>Disconnecting call in requestMicrophonePermission');
//         conversation.endSession();
//       }
//     }, 1000);
//     return () => {
//       if (sessionStartedRef.current) {
//         clearTimeout(sessionStartedRef.current);
//       }
//     };
//   }, [
//     conversation,
//     getContext,
//     isCallLimitExausted,
//     isInternetReachable,
//     navigation,
//     selectedAgent.hasFreeCallSeconds,
//     selectedAgent?.personaId,
//     selectedAgent.voiceAgentDetails?.voiceAgentId,
//     userData?.userId,
//   ]);
//   useEffect(() => {
//     const prevAppState = prevAppStateRef.current;
//     const isTransitioningToActive =
//       prevAppState !== 'active' && appState === 'active';

//     if (isTransitioningToActive) {
//       if (backgroundTimeoutRef.current) {
//         clearTimeout(backgroundTimeoutRef.current);
//         backgroundTimeoutRef.current = null;
//       }
//       conversation.setMicMuted(false);
//       if (!sessionStarted && !isCallLimitExausted) {
//         const otherOptions = {
//           dynamicVariables: {
//             previous_context: getContext(),
//             language: selectedLanguageRef.current || 'English',
//           },
//         } as ConversationConfig;
//         const options = {
//           agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
//           userId: userData?.userId?.toString() ?? '',
//           ...otherOptions,
//         } as ConversationConfig;
//         sessionStarted = true;
//         conversation.startSession(options);
//       }
//     } else if (appState !== 'active') {
//       conversation.setMicMuted(true);
//       // conversation.endSession();
//       conversation.sendUserMessage('stop talking');
//       // Start 30-second timeout to stop agent and disconnect if user doesn't come back
//       backgroundTimeoutRef.current = setTimeout(() => {
//         // Stop the agent from talking
//         conversation.sendUserMessage('stop talking');
//         // Disconnect the call
//         console.log('>>Disconnecting call in timeout');
//         endCallMutation({
//           conversation_id:
//             primitiveStorage.getString(
//               MetaInfoStorageKeys.CallConversationId
//             ) ?? '',
//           persona_id: selectedAgent?.personaId ?? 0,
//         });
//         conversation.endSession();

//         backgroundTimeoutRef.current = null;
//         sessionStarted = false;
//       }, 30000); //
//     }

//     prevAppStateRef.current = appState;
//     return () => {
//       if (backgroundTimeoutRef.current) {
//         clearTimeout(backgroundTimeoutRef.current);
//         backgroundTimeoutRef.current = null;
//       }
//     };
//   }, [
//     appState,
//     conversation,
//     endCallMutation,
//     getContext,
//     isCallLimitExausted,
//     selectedAgent?.personaId,
//     selectedAgent?.voiceAgentDetails?.voiceAgentId,
//     userData?.userId,
//   ]);
//   const handleCleanupBeforeRemove = useCallback(async () => {
//     try {
//       if (subtitleTimeoutRef.current) {
//         clearTimeout(subtitleTimeoutRef.current);
//       }
//       INITIAL_CONTEXT_SENT = false;
//       console.log('>>Disconnecting call in handleCleanupBeforeRemove');
//       conversation.endSession();
//       if (isConnectedAtleastOnceRef.current) {
//         primitiveStorage.set(
//           MetaInfoStorageKeys.LastAiCallDuration,
//           (Date.now() - startTime.current) / 1000
//         );
//         EventRegister.emit(CALL_ENDED_FEEDBACK_TOAST_EVENT);
//         primitiveStorage.set(
//           RECENTLY_CALLED_KEY +
//             '_' +
//             selectedAgent.voiceAgentDetails?.voiceAgentId,
//           Date.now()
//         );
//       }
//       stop();
//       AnalyticsManager.logEvent({
//         eventType: EventEnum.AIBotV2,
//         eventName: 'Disconnect Call',
//         properties: {
//           persona_id: selectedAgent?.personaId ?? '',
//           voice_agent_id: selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
//           screen_ab_exp_name: 'ai_companion_monetisation_experiment',
//           screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
//           screen_ab_platform: 'Growthbook',
//           remaining_balance: availbaleItems?.itemsAvailable?.aiCallSecond ?? 0,
//           balance_unit: 'seconds',
//           bot_language: selectedLanguageRef.current,
//         },
//       });
//     } catch (error) {
//       console.error(
//         '>>Error cleaning up before remove:',
//         error,
//         selectedAgent.voiceAgentDetails?.voiceAgentId
//       );
//     }
//   }, [
//     conversation,
//     stop,
//     selectedAgent?.personaId,
//     selectedAgent.voiceAgentDetails?.voiceAgentId,
//     selectedAgent.hasFreeCallSeconds,
//     availbaleItems?.itemsAvailable.aiCallSecond,
//   ]);
//   useEffect(() => {
//     const unsubscribe = navigation.addListener(
//       'beforeRemove',
//       handleCleanupBeforeRemove
//     );

//     return unsubscribe;
//   }, [handleCleanupBeforeRemove, navigation]);

//   const { top, bottom } = useSafeAreaInsets();
//   const getGradientContainerStyle = useCallback(
//     () => ({
//       ...styles.callScreenGradientContainer,
//       paddingTop: Math.max(top, 60),
//       paddingBottom: bottom,
//     }),
//     [top, bottom]
//   );
//   const getBottomContainerStyle = useCallback(
//     () => ({
//       ...styles.callScreenBottomContainer,
//       paddingBottom: Math.max(52, bottom),
//     }),
//     [bottom]
//   );
//   const getCallStatusText = useCallback(
//     (status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting') => {
//       if (isCallLimitExausted) {
//         return '';
//       }
//       if (status === 'connected' && isMicMuted) {
//         return 'Mic is off';
//       }
//       switch (status) {
//         case 'disconnected':
//           return '';
//         case 'connecting':
//           return 'Connecting...';
//         case 'connected':
//           if (conversation.isSpeaking) {
//             return '';
//           }
//           return '👂🏻 Listening! speak now';
//         case 'disconnecting':
//           return 'Disconnecting...';
//         default:
//           return '';
//       }
//     },
//     [conversation.isSpeaking, isMicMuted, isCallLimitExausted]
//   );
//   const isTogglingMic = useRef(false);
//   const toggleMicrophone = useCallback(async () => {
//     if (conversation.status === 'connected' && !isTogglingMic.current) {
//       try {
//         isTogglingMic.current = true;
//         const newMutedState = !isMicMuted;
//         conversation.setMicMuted(newMutedState);
//         setIsMicMuted(newMutedState);
//         setTimeout(() => {
//           isTogglingMic.current = false;
//         }, 300);
//       } catch (error) {
//         console.error('>>Error toggling microphone:', error);
//         isTogglingMic.current = false;
//       }
//     }
//   }, [conversation, isMicMuted]);
//   useEffect(() => {
//     if (conversation.status === 'connected') {
//       isConnectedAtleastOnceRef.current = true;
//     }
//   }, [conversation.status]);

//   const getMicIcon = useCallback(() => {
//     if (isMicMuted && isCallLimitExausted) {
//       return (
//         <TouchableOpacity
//           disabled
//           hitSlop={32}
//           style={styles.callScreenMicButton}
//         >
//           <MikeIcon color={colors.typography.onyx} size={dimensions[6]} />
//         </TouchableOpacity>
//       );
//     } else if (isMicMuted) {
//       return (
//         <TouchableOpacity
//           hitSlop={32}
//           style={styles.callScreenMicButton}
//           onPress={toggleMicrophone}
//         >
//           <MikeOff
//             color={colors.semantics.cinnamonRedRed_1}
//             size={dimensions[6]}
//           />
//         </TouchableOpacity>
//       );
//     } else {
//       return (
//         <TouchableOpacity
//           disabled={conversation.status !== 'connected'}
//           hitSlop={32}
//           style={styles.callScreenMicButton}
//           onPress={toggleMicrophone}
//         >
//           <MikeIcon
//             size={dimensions[6]}
//             color={
//               conversation.status === 'connected'
//                 ? colors.common.white
//                 : colors.typography.onyx
//             }
//           />
//         </TouchableOpacity>
//       );
//     }
//   }, [conversation.status, isCallLimitExausted, isMicMuted, toggleMicrophone]);

//   const onSuccessAIPlans = useCallback(
//     (type: string, label: string, didBuyAnything?: boolean) => {
//       if (didBuyAnything) {
//         setTimeout(async () => {
//           setIsCallLimitExausted(false);
//           setIsMicMuted(false);
//           conversation.setMicMuted(false);
//           let language = selectedLanguageRef.current;
//           if (!language) {
//             language =
//               (await AsyncStorage.getItem(
//                 SELECTED_LANDUAGE_AI_COMPANION_KEY
//               )) || 'english';
//           }
//           const otherOptions = {
//             dynamicVariables: {
//               previous_context: getContext(),
//               language: language || 'English',
//             },
//           } as ConversationConfig;
//           const options = {
//             agentId: selectedAgent?.voiceAgentDetails?.voiceAgentId,
//             userId: userData?.userId?.toString() ?? '',
//             ...otherOptions,
//           } as ConversationConfig;
//           conversation.startSession(options);
//           purchasedProductRef.current = false;
//         }, 1000);
//       } else {
//         navigation.goBack();
//       }
//     },
//     [
//       conversation,
//       getContext,
//       navigation,
//       selectedAgent?.voiceAgentDetails?.voiceAgentId,
//       userData?.userId,
//     ]
//   );

//   return (
//     <LinearGradient
//       colors={CALL_SCREEN_LINEAR_GRADIENT_PROPS.colors}
//       end={CALL_SCREEN_LINEAR_GRADIENT_PROPS.end}
//       start={CALL_SCREEN_LINEAR_GRADIENT_PROPS.start}
//       style={getGradientContainerStyle()}
//     >
//       <View style={styles.callScreenHeaderContainer}>
//         <StyledText style={styles.callScreenHeaderText} variant="h3">
//           {selectedAgent.personalityDetails.personaType} {' - '}{' '}
//           {selectedAgent.personaName}
//         </StyledText>
//         {conversation.status === 'connected' && !isCallLimitExausted && (
//           <CallTimer callStatus={conversation.status} />
//         )}
//         {isCallLimitExausted ? (
//           <StyledText style={styles.callScreenCallTimerText}>
//             on hold
//           </StyledText>
//         ) : null}
//       </View>
//       <View style={styles.callScreenLottieContainer}>
//         <AnimatedLottieView
//           autoPlay
//           loop
//           style={styles.callScreenLottieView}
//           source={{
//             uri: isCallLimitExausted
//               ? ''
//               : conversation.isSpeaking
//               ? SPEAKING_LOTTIE
//               : LISTNING_LOTTIE,
//           }}
//         />
//         <FastImage
//           source={{ uri: selectedAgent.personaImage }}
//           style={styles.callScreenPersonaImage}
//         />
//         {!!isCallLimitExausted && (
//           <View style={{ marginTop: -dimensions[4] }}>
//             <HoldFilledIcon />
//           </View>
//         )}
//       </View>
//       {isCallLimitExausted ? (
//         <CallTimeEnded
//           buttonLabel="Extend the call"
//           hasFreeCallSeconds={selectedAgent.hasFreeCallSeconds}
//           infoText=" Call will resume after recharge"
//           personaId={selectedAgent?.personaId ?? 0}
//           title={'Your talk-time is over. Buy more mins to keep talking.'}
//           icon={
//             <WarningIcon
//               color={colors.semantics.cinnamonRedRed_1}
//               size={dimensions[6]}
//             />
//           }
//           infoIcon={
//             <InfoIcon
//               color={colors.typography.blueDisabled_2}
//               size={dimensions[3]}
//             />
//           }
//           onExtendCall={() => {
//             AnalyticsManager.logEvent({
//               eventType: EventEnum.AIBotLimitExhaustion,
//               eventName: 'CTA Clicked',
//               properties: {
//                 persona_id: selectedAgent?.personaId ?? 0,
//                 cta: 'extend_call',
//                 screen_ab_exp_name: 'ai_companion_monetisation_experiment',
//                 screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
//                   ? 'A'
//                   : 'B',
//                 screen_ab_platform: 'Growthbook',
//                 bot_language: selectedLanguageRef.current,
//               },
//             });
//             purchasedProductRef.current = true;
//             navigation.navigate('Monetization', {
//               screen: 'AICallTemplateScreen',
//               params: {
//                 groupType: 'AI_CALL_SECOND',
//                 isSwipeable: false,
//                 onSuccess: onSuccessAIPlans,
//                 source: 'Ongoing Call',
//               },
//             });
//           }}
//         />
//       ) : (
//         !!subtitle.length && (
//           <TwoLineStreamingText
//             containerStyle={styles.callScreenSubtitleContainer}
//             delay={200}
//             subtitle={subtitle}
//             textStyle={styles.callScreenSubtitleText}
//           />
//         )
//       )}
//       <View style={getBottomContainerStyle()}>
//         {
//           <StyledText style={styles.callScreenStatusText} variant={'b-ultra'}>
//             {getCallStatusText(conversation.status)}
//           </StyledText>
//         }
//         <View style={styles.callScreenControlsRow}>
//           {getMicIcon()}
//           {!isInternetReachable && !isCallLimitExausted ? (
//             <StyledText
//               style={styles.callScreenNoInternetText}
//               variant={'b2-m'}
//             >
//               No internet
//             </StyledText>
//           ) : (
//             !!conversation.isSpeaking &&
//             !isCallLimitExausted && (
//               <TouchableOpacity
//                 style={styles.callScreenInterruptButton}
//                 onPress={() => {
//                   conversation.sendUserMessage('stop talking');
//                   setSubtitle('');
//                   AnalyticsManager.logEvent({
//                     eventType: EventEnum.AIBotV2,
//                     eventName: 'Tap to interrupt',
//                     properties: {
//                       persona_id: selectedAgent?.personaId ?? '',
//                       voice_agent_id:
//                         selectedAgent.voiceAgentDetails?.voiceAgentId ?? '',
//                       screen_ab_exp_name:
//                         'ai_companion_monetisation_experiment',
//                       screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
//                         ? 'A'
//                         : 'B',
//                       screen_ab_platform: 'Growthbook',
//                       bot_language: selectedLanguageRef.current,
//                     },
//                   });
//                 }}
//               >
//                 <StyledText
//                   style={styles.callScreenInterruptButtonText}
//                   variant="b2-m"
//                 >
//                   {'Tap to interrupt'}
//                 </StyledText>
//               </TouchableOpacity>
//             )
//           )}
//           <TouchableOpacity
//             hitSlop={32}
//             style={styles.callScreenEndCallButton}
//             onPress={() => {
//               if (isCallLimitExausted) {
//                 navigation.navigate('Monetization', {
//                   screen: 'AICallTemplateScreen',
//                   params: {
//                     groupType: 'AI_CALL_SECOND',
//                     isSwipeable: false,
//                     onSuccess: onSuccessAIPlans,
//                     source: 'Ongoing Call',
//                   },
//                 });
//                 return;
//               }
//               navigation.goBack();
//             }}
//           >
//             <CallIcon
//               color={colors.semantics.cinnamonRedRed_1}
//               size={dimensions[6]}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>
//       <Modal transparent visible={isLanguageSelectionModalVisible}>
//         <LanguageSelectionModal
//           onSelectLanguage={(language) => {
//             // setLanguage(language);
//             console.log('=> language =>', language);
//             setIsLanguageSelectionModalVisible(false);
//           }}
//         />
//       </Modal>
//     </LinearGradient>
//   );
// };

const CallScreen = () => {
  return (
    <View />
    // <ElevenLabsProvider>
    //   <CallScreenContent />
    // </ElevenLabsProvider>
  );
};

export default CallScreen;
