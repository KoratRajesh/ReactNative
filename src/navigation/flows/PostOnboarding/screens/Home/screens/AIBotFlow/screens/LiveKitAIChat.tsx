// import React, { useEffect, useRef, useState } from 'react';
// import { View, StyleSheet, Platform, PermissionsAndroid } from 'react-native';
// import { Audio } from 'expo-av';
// import {
//     AudioSession,
//     LiveKitRoom,
//     useTracks,
//     TrackReferenceOrPlaceholder,
//     VideoTrack,
//     isTrackReference,
//     registerGlobals,
//   } from '@livekit/react-native';
//   import { Track } from 'livekit-client';
// import { BlurView } from 'expo-blur';
// import AnimatedLottieView from 'lottie-react-native';
// import { Show, StyledText } from '@components';
// import { useIsFocused } from '@react-navigation/native';
// registerGlobals();
// type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';
// type AgentState = 'idle' | 'listening' | 'speaking' | 'processing';

// const LiveKitAIChat = () => {
//   const isFocused = useIsFocused();
//   const roomRef = useRef<Room | null>(null);
//   const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
//   const [agentState, setAgentState] = useState<AgentState>('idle');
//   const [error, setError] = useState<string | null>(null);
//   const oneTimeRef = useRef(false);

//   // LiveKit configuration
//   const LIVEKIT_URL = 'wss://your-livekit-server.com'; // Replace with your LiveKit server URL
//   const AGENT_ROOM_NAME = 'ai-agent-room'; // Replace with your agent room name
//   const TOKEN = 'your-auth-token'; // Replace with your authentication token

//   // Request microphone permissions
//   const requestAudioPermission = async (): Promise<boolean> => {
//     try {
//       if (Platform.OS === 'android') {
//         const granted = await PermissionsAndroid.request(
//           PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//           {
//             title: 'Microphone Permission',
//             message: 'We need access to your microphone for voice conversation',
//             buttonNeutral: 'Ask Me Later',
//             buttonNegative: 'Cancel',
//             buttonPositive: 'OK',
//           }
//         );
//         return granted === PermissionsAndroid.RESULTS.GRANTED;
//       } else {
//         const { status } = await Audio.requestPermissionsAsync();
//         return status === 'granted';
//       }
//     } catch (err) {
//       console.error('Error requesting audio permission:', err);
//       return false;
//     }
//   };

//   // Connect to LiveKit room
//   const connectToRoom = async () => {
//     try {
//       const hasPermission = await requestAudioPermission();
//       if (!hasPermission) {
//         setError('Microphone permission denied');
//         return;
//       }

//       const room = new Room();
//       roomRef.current = room;

//       // Set up event listeners
//       room.on(RoomEvent.Connected, () => {
//         console.log('Connected to LiveKit room');
//         setConnectionState('connected');
//         setAgentState('listening');
//       });

//       room.on(RoomEvent.Disconnected, () => {
//         console.log('Disconnected from LiveKit room');
//         setConnectionState('disconnected');
//         setAgentState('idle');
//       });

//       room.on(RoomEvent.Reconnecting, () => {
//         console.log('Reconnecting to LiveKit room');
//         setConnectionState('reconnecting');
//       });

//       room.on(RoomEvent.Reconnected, () => {
//         console.log('Reconnected to LiveKit room');
//         setConnectionState('connected');
//       });

//       // Handle remote participant (AI agent)
//       room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
//         console.log('Participant connected:', participant.identity);
//         handleRemoteTracks(participant);

//         participant.on('trackSubscribed', (track) => {
//           console.log('Track subscribed:', track.kind);
//           if (track.kind === 'audio') {
//             setAgentState('speaking');
//           }
//         });

//         participant.on('trackUnsubscribed', (track) => {
//           console.log('Track unsubscribed:', track.kind);
//           if (track.kind === 'audio') {
//             setAgentState('listening');
//           }
//         });

//         participant.on('isSpeakingChanged', (isSpeaking: boolean) => {
//           console.log('Agent is speaking:', isSpeaking);
//           setAgentState(isSpeaking ? 'speaking' : 'listening');
//         });
//       });

//       room.on(RoomEvent.ParticipantDisconnected, (participant) => {
//         console.log('Participant disconnected:', participant.identity);
//       });

//       room.on(RoomEvent.RoomMetadataChanged, (metadata) => {
//         console.log('Room metadata changed:', metadata);
//       });

//       // Connect to the room
//       setConnectionState('connecting');
//       await room.connect(LIVEKIT_URL, TOKEN, {
//         autoSubscribe: true,
//         adaptiveStream: true,
//       });

//       // Enable microphone
//       await room.localParticipant?.setMicrophoneEnabled(true);

//     } catch (err) {
//       console.error('Error connecting to LiveKit:', err);
//       setError(err instanceof Error ? err.message : 'Failed to connect');
//       setConnectionState('disconnected');
//       setAgentState('idle');
//     }
//   };

//   // Handle remote tracks from participants
//   const handleRemoteTracks = (participant: RemoteParticipant) => {
//     participant.trackPublications.forEach((publication: RemoteTrackPublication) => {
//       if (publication.track) {
//         console.log('Remote track:', publication.track.kind);

//         if (publication.kind === 'audio') {
//           // Check if audio is playing
//           publication.track.on('playableChanged', (isPlayable: boolean) => {
//             if (isPlayable && publication.isSubscribed) {
//               setAgentState('speaking');
//             } else {
//               setAgentState('listening');
//             }
//           });
//         }
//       }
//     });
//   };

//   // Disconnect from room
//   const disconnectFromRoom = async () => {
//     try {
//       if (roomRef.current) {
//         await roomRef.current.disconnect();
//         roomRef.current = null;
//       }
//     } catch (err) {
//       console.error('Error disconnecting from LiveKit:', err);
//     }
//   };

//   useEffect(() => {
//     if (isFocused && !oneTimeRef.current) {
//       oneTimeRef.current = true;
//       connectToRoom();
//     }

//     return () => {
//       disconnectFromRoom();
//     };
//   }, [isFocused]);

//   return (
//     <View style={styles.container}>
//       <BlurView intensity={20} style={styles.blurContainer}>
//         {/* Status indicators */}
//         <View style={styles.statusContainer}>
//           <Show when={connectionState === 'connecting' || connectionState === 'reconnecting'}>
//             <View style={styles.statusRow}>
//               <StyledText style={styles.statusText}>
//                 {connectionState === 'connecting' ? 'Connecting...' : 'Reconnecting...'}
//               </StyledText>
//             </View>
//           </Show>

//           <Show when={connectionState === 'connected'}>
//             <View style={styles.statusRow}>
//               <View style={styles.connectedDot} />
//               <StyledText style={styles.statusText}>Connected</StyledText>
//             </View>
//           </Show>

//           <Show when={connectionState === 'disconnected'}>
//             <View style={styles.statusRow}>
//               <StyledText style={styles.statusText}>Disconnected</StyledText>
//             </View>
//           </Show>

//           <Show when={!!error}>
//             <View style={styles.errorContainer}>
//               <StyledText style={styles.errorText}>{error}</StyledText>
//             </View>
//           </Show>
//         </View>

//         {/* Agent state indicator */}
//         <Show when={connectionState === 'connected'}>
//           <View style={styles.agentStateContainer}>
//             <Show when={agentState === 'listening'}>
//               <View style={styles.stateContent}>
//                 <AnimatedLottieView
//                   source={require('@assets/lottie/common/listening.json')} // Add your listening animation
//                   autoPlay
//                   loop
//                   style={styles.animation}
//                 />
//                 <StyledText style={styles.stateText}>Listening...</StyledText>
//               </View>
//             </Show>

//             <Show when={agentState === 'speaking'}>
//               <View style={styles.stateContent}>
//                 <AnimatedLottieView
//                   source={require('@assets/lottie/common/speaking.json')} // Add your speaking animation
//                   autoPlay
//                   loop
//                   style={styles.animation}
//                 />
//                 <StyledText style={styles.stateText}>Speaking...</StyledText>
//               </View>
//             </Show>

//             <Show when={agentState === 'idle'}>
//               <View style={styles.stateContent}>
//                 <AnimatedLottieView
//                   source={require('@assets/lottie/common/idle.json')} // Add your idle animation
//                   autoPlay
//                   loop={false}
//                   style={styles.animation}
//                 />
//                 <StyledText style={styles.stateText}>Ready</StyledText>
//               </View>
//             </Show>

//             <Show when={agentState === 'processing'}>
//               <View style={styles.stateContent}>
//                 <AnimatedLottieView
//                   source={require('@assets/lottie/common/loader.json')}
//                   autoPlay
//                   loop
//                   style={styles.animation}
//                 />
//                 <StyledText style={styles.stateText}>Processing...</StyledText>
//               </View>
//             </Show>
//           </View>
//         </View>

//         {/* Microphone indicator */}
//         <View style={styles.micIndicator}>
//           <View style={styles.micDot} />
//           <StyledText style={styles.micText}>Microphone Active</StyledText>
//         </View>
//       </BlurView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   blurContainer: {
//     flex: 1,
//     width: '100%',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   statusContainer: {
//     position: 'absolute',
//     top: 60,
//     alignItems: 'center',
//   },
//   statusRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   connectedDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: '#4CAF50',
//   },
//   statusText: {
//     fontSize: 16,
//     color: '#fff',
//     fontWeight: '500',
//   },
//   errorContainer: {
//     backgroundColor: 'rgba(244, 67, 54, 0.2)',
//     padding: 12,
//     borderRadius: 8,
//     marginTop: 12,
//   },
//   errorText: {
//     color: '#ff5252',
//     fontSize: 14,
//     textAlign: 'center',
//   },
//   agentStateContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     width: '100%',
//   },
//   stateContent: {
//     alignItems: 'center',
//     gap: 20,
//   },
//   animation: {
//     width: 200,
//     height: 200,
//   },
//   stateText: {
//     fontSize: 24,
//     color: '#fff',
//     fontWeight: '600',
//   },
//   micIndicator: {
//     position: 'absolute',
//     bottom: 40,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     backgroundColor: 'rgba(0, 0, 0, 0.3)',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },
//   micDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: '#f44336',
//     shadowColor: '#f44336',
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.8,
//     shadowRadius: 4,
//   },
//   micText: {
//     color: '#fff',
//     fontSize: 14,
//     fontWeight: '500',
//   },
// });

// export default LiveKitAIChat;
