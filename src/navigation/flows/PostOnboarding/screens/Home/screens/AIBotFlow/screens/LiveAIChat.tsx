import * as MediaLibrary from 'expo-media-library';

import { Show, StyledText } from '@components';
import { useEffect, useRef, useState } from 'react';

import { View } from 'react-native';
import { useConversation } from '@elevenlabs/react-native';

const LiveAIChat = () => {
  const requestAudioPermission = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync(false, [
      'audio',
    ]);
    if (status !== 'granted') {
      return false;
    }
    return true;
  };

  const [mode, setMode] = useState<'speaking' | 'listening'>('listening');

  const oneTimeRef = useRef(false);

  const conversation = useConversation({
    onConnect: () => console.log('Connected to conversation'),
    onDisconnect: () => console.log('Disconnected from conversation'),
    onMessage: (message) => {
      console.log('Received message:', message);
      if (message.source === 'ai') {
        conversation.sendUserMessage('Hi, can you help me with my problem?');
      }
    },
    onError: (error) => console.error('Conversation error:', error),
    onModeChange: (prop) => setMode(prop.mode),
    onStatusChange: (prop) =>
      console.log('Conversation status changed:', prop.status),
    onCanSendFeedbackChange: (prop) =>
      console.log('Can send feedback changed:', prop.canSendFeedback),
    onUnhandledClientToolCall: (params) =>
      console.log('Unhandled client tool call:', params),
  });

  useEffect(() => {
    requestAudioPermission().then((granted) => {
      if (granted) {
        if (oneTimeRef.current) {
          return;
        }
        oneTimeRef.current = true;
        conversation.startSession({
          agentId: 'agent_0601k975s02tf4p85j0zqbd3cy15',
        });
      } else {
        console.log('Audio permission denied');
      }
    });
  }, [conversation]);
  console.log('conversation.getId()', conversation.getId());
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'red',
      }}
    >
      <Show when={conversation.status === 'connected'}>
        <StyledText>Connected to conversation</StyledText>
      </Show>
      <Show when={conversation.status === 'disconnected'}>
        <StyledText>Disconnected from conversation</StyledText>
      </Show>

      <Show when={mode === 'speaking'}>
        <StyledText>Speaking</StyledText>
      </Show>
      <Show when={mode === 'listening'}>
        <StyledText>Listening</StyledText>
      </Show>
    </View>
  );
};

export default LiveAIChat;
