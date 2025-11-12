// import { CallIcon, MikeIcon, MikeOff, StyledText } from '@components';
// import FastImage from '@d11/react-native-fast-image';
// import { ElevenLabsProvider, useConversation } from '@elevenlabs/react-native';
// import { borderRadii, colors, dimensions } from '@foundation';
// import { useUserDetailsQuery } from '@hooks';
// import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { Audio } from 'expo-av';
// import { LinearGradient } from 'expo-linear-gradient';
// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   Alert,
//   Dimensions,
//   Linking,
//   Platform,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { EventRegister } from 'react-native-event-listeners';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import {
//   AGENT_ID,
//   CALL_ENDED_FEEDBACK_TOAST_EVENT,
//   CALL_SCREEN_LINEAR_GRADIENT_PROPS,
//   PERSONA_SCREEN_DATA_FEMALE,
//   PERSONA_SCREEN_DATA_MALE,
// } from './constants';
// import { AIBotV2StackParamList } from './types';
// const WINDOW_HEIGHT = Dimensions.get('window').height;
// let sessionStarted = false;

import { View } from 'react-native';

// // Memoized Timer Display Component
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
//       <StyledText
//         variant="b1"
//         style={{
//           color: colors.divider.dividerBlueDiv,
//           marginTop: dimensions[2.5],
//         }}
//       >
//         {formatCallDuration(callDuration)}
//       </StyledText>
//     );
//   }
// );

// CallTimer.displayName = 'CallTimer';

// const CallScreenContent = () => {
//   const [subtitle, setSubtitle] = useState('');
//   const navigation =
//     useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
//   const route = useRoute<RouteProp<AIBotV2StackParamList, 'CallScreen'>>();
//   const { selectedAgentIndex } = route.params;
//   const { data: userData } = useUserDetailsQuery();
//   const gender = userData?.gender;
//   const personaScreenData =
//     gender === 'Male' ? PERSONA_SCREEN_DATA_MALE : PERSONA_SCREEN_DATA_FEMALE;
//   const selectedAgent = personaScreenData[selectedAgentIndex];
//   const hasShownAlert = useRef(false);
//   const [isMicMuted, setIsMicMuted] = useState(false);

//   const onConnect = useCallback((props: { conversationId: string }) => {
//     console.log('>>Connected to conversation:', props.conversationId);
//     setIsMicMuted(false); // Reset mic state on connect
//   }, []);

//   const onDisconnect = useCallback(() => {
//     console.log('>>Disconnected from conversation');
//     sessionStarted = false; // Reset flag on disconnect
//     setIsMicMuted(false); // Reset mic state on disconnect
//   }, []);

//   const onMessage = useCallback(
//     (props: { message: string; source: 'user' | 'ai' }) => {
//       console.log('>>Received message:', props);
//       if (props.source === 'ai') {
//         setSubtitle(props.message);
//       } else {
//         setSubtitle('');
//       }
//     },
//     []
//   );

//   const onError = useCallback((message: string, context?: unknown) => {
//     console.error('>>Conversation error:', message, context);
//   }, []);

//   const lastModeRef = useRef<'speaking' | 'listening'>('listening');

//   const onModeChange = useCallback(
//     (prop: { mode: 'speaking' | 'listening' }) => {
//       // Only log if mode actually changed (prevent duplicate logs)
//       if (lastModeRef.current !== prop.mode) {
//         console.log('>>Conversation mode changed:', prop.mode);
//         lastModeRef.current = prop.mode;
//       }
//     },
//     []
//   );

//   const onStatusChange = useCallback(
//     (prop: {
//       status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting';
//     }) => {
//       console.log('>>Conversation status changed:', prop.status);
//     },
//     []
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
//     onMessage,
//     onError,
//     onModeChange,
//     onStatusChange,
//     onCanSendFeedbackChange,
//     onUnhandledClientToolCall,
//   });
//   useEffect(() => {
//     // Use module-level flag to prevent multiple starts
//     if (sessionStarted) {
//       console.log('>>Session already started, skipping');
//       return;
//     }

//     const setupAudioSession = async () => {
//       try {
//         // Configure audio session to play through speaker when headphones are not connected
//         await Audio.setAudioModeAsync({
//           allowsRecordingIOS: true,
//           playsInSilentModeIOS: true,
//           staysActiveInBackground: false,
//           shouldDuckAndroid: true,
//           playThroughEarpieceAndroid: false, // Force speaker output on Android
//         });
//         console.log('>>Audio session configured for speaker output');
//       } catch (error) {
//         console.error('Error setting audio mode:', error);
//       }
//     };

//     const requestMicrophonePermission = async () => {
//       console.log('>>requestMicrophonePermissionCalled');
//       try {
//         const { status: existingStatus } = await Audio.getPermissionsAsync();

//         let finalStatus = existingStatus;

//         if (existingStatus !== 'granted') {
//           const { status } = await Audio.requestPermissionsAsync();
//           finalStatus = status;
//         }

//         if (finalStatus === 'granted') {
//           console.log('Microphone permission granted');
//           // Setup audio session before starting conversation
//           await setupAudioSession();
//           sessionStarted = true;
//           await conversation.startSession({
//             agentId: AGENT_ID,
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

//     requestMicrophonePermission();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Separate cleanup effect
//   useEffect(() => {
//     const unsubscribe = navigation.addListener('beforeRemove', () => {
//       console.log('>>Navigating away from CallScreen, ending session');
//       if (
//         conversation.status === 'connected' ||
//         conversation.status === 'connecting'
//       ) {
//         conversation.endSession();
//       }
//       sessionStarted = false; // Reset flag when leaving screen
//     });

//     return unsubscribe;
//   }, [navigation, conversation]);

//   const { top, bottom } = useSafeAreaInsets();
//   const getCallStatusText = useCallback(
//     (status: 'disconnected' | 'connecting' | 'connected' | 'disconnecting') => {
//       if (status === 'connected' && isMicMuted) {
//         return 'Mic is off';
//       }
//       switch (status) {
//         case 'disconnected':
//           return 'Disconnected';
//         case 'connecting':
//           return 'Connecting...';
//         case 'connected':
//           return '👂🏻 Listening! speak now';
//         case 'disconnecting':
//           return 'Disconnecting...';
//         default:
//           return '';
//       }
//     },
//     [isMicMuted]
//   );
//   const isTogglingMic = useRef(false);
//   const toggleMicrophone = useCallback(async () => {
//     if (conversation.status === 'connected' && !isTogglingMic.current) {
//       try {
//         isTogglingMic.current = true;
//         const newMutedState = !isMicMuted;
//         conversation.setMicMuted(newMutedState);
//         setIsMicMuted(newMutedState);
//         console.log(`>>Microphone ${newMutedState ? 'muted' : 'unmuted'}`);

//         // Small delay to prevent rapid toggling
//         setTimeout(() => {
//           isTogglingMic.current = false;
//         }, 300);
//       } catch (error) {
//         console.error('>>Error toggling microphone:', error);
//         isTogglingMic.current = false;
//       }
//     }
//   }, [conversation, isMicMuted]);
//   return (
//     <LinearGradient
//       colors={CALL_SCREEN_LINEAR_GRADIENT_PROPS.colors}
//       end={CALL_SCREEN_LINEAR_GRADIENT_PROPS.end}
//       start={CALL_SCREEN_LINEAR_GRADIENT_PROPS.start}
//       style={{
//         flex: 1,
//         paddingTop: top,
//         paddingBottom: bottom,
//       }}
//     >
//       <View
//         style={{
//           width: '100%',
//           alignItems: 'center',
//           justifyContent: 'center',
//         }}
//       >
//         <StyledText style={{ color: colors.common.white }} variant="h3">
//           {selectedAgent.agentType} {' - '} {selectedAgent.agentName}
//         </StyledText>
//         {conversation.status === 'connected' && (
//           <CallTimer callStatus={conversation.status} />
//         )}
//       </View>
//       <FastImage
//         source={{ uri: selectedAgent.agentImage }}
//         style={{
//           width: 100,
//           height: 100,
//           borderRadius: borderRadii.full,
//           alignSelf: 'center',
//           marginTop: WINDOW_HEIGHT * 0.2,
//         }}
//       />
//       {!!subtitle.length && (
//         <View
//           style={{
//             backgroundColor: colors.typography.vampireBlack,
//             padding: dimensions[4],
//             borderRadius: borderRadii.md,
//             marginTop: dimensions[6],
//             marginHorizontal: dimensions[4],
//           }}
//         >
//           <StyledText style={{ color: colors.common.white }} variant="b1-m">
//             {subtitle}
//           </StyledText>
//         </View>
//       )}
//       <View
//         style={{
//           paddingHorizontal: dimensions[4],
//           paddingBottom: Math.max(52, bottom),
//           position: 'absolute',
//           bottom: 0,
//           left: 0,
//           right: 0,
//         }}
//       >
//         <StyledText
//           style={{ color: colors.common.white, textAlign: 'center' }}
//           variant={'b-ultra'}
//         >
//           {getCallStatusText(conversation.status)}
//         </StyledText>
//         <View
//           style={{
//             flexDirection: 'row',
//             alignItems: 'center',
//             justifyContent: 'space-between',
//             marginTop: dimensions[11],
//             paddingHorizontal: dimensions[4],
//           }}
//         >
//           {isMicMuted ? (
//             <TouchableOpacity
//               hitSlop={32}
//               style={{
//                 padding: dimensions[4],
//                 borderRadius: borderRadii.full,
//                 backgroundColor: colors.background.iconGreyBackground,
//               }}
//               onPress={toggleMicrophone}
//             >
//               <MikeOff
//                 color={colors.semantics.cinnamonRed}
//                 size={dimensions[6]}
//               />
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity
//               disabled={conversation.status !== 'connected'}
//               hitSlop={32}
//               style={{
//                 padding: dimensions[4],
//                 borderRadius: borderRadii.full,
//                 backgroundColor: colors.background.iconGreyBackground,
//               }}
//               onPress={toggleMicrophone}
//             >
//               <MikeIcon
//                 size={dimensions[6]}
//                 color={
//                   conversation.status === 'connected'
//                     ? colors.common.white
//                     : colors.typography.onyx
//                 }
//               />
//             </TouchableOpacity>
//           )}
//           {!!conversation.isSpeaking && (
//             <TouchableOpacity
//               style={{
//                 borderRadius: borderRadii.md,
//                 backgroundColor: colors.background.iconGreyBackground,
//                 paddingHorizontal: dimensions[4],
//                 paddingVertical: dimensions[2],
//               }}
//               onPress={async () => {
//                 conversation.sendContextualUpdate(
//                   'User wants you to stop speaking and start listning'
//                 );
//                 // const sendMessage = async () => {
//                 //   await conversation.sendUserMessage('Hello, how can you help me?');
//                 // };
//               }}
//             >
//               <StyledText
//                 style={{ color: colors.background.tidalGreen }}
//                 variant="b2-m"
//               >
//                 {'Tap to interrupt'}
//               </StyledText>
//             </TouchableOpacity>
//           )}
//           <TouchableOpacity
//             hitSlop={32}
//             style={{
//               padding: dimensions[4],
//               borderRadius: borderRadii.full,
//               backgroundColor: colors.background.iconGreyBackground,
//             }}
//             onPress={() => {
//               EventRegister.emit(CALL_ENDED_FEEDBACK_TOAST_EVENT);
//               navigation.canGoBack() && navigation.goBack();
//             }}
//           >
//             <CallIcon
//               color={colors.semantics.cinnamonRed}
//               size={dimensions[6]}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>
//     </LinearGradient>
//   );
// };

// // Wrap with ElevenLabsProvider HOC
// const CallScreen = () => {
//   return (
//     <ElevenLabsProvider>
//       <CallScreenContent />
//     </ElevenLabsProvider>
//   );
// };
const CallScreen = () => {
  return <View />;
};
export default CallScreen;
