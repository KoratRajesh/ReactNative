import { ElevenLabsProvider, useConversation } from '@elevenlabs/react-native';
import { Button, View } from 'react-native';

const TestCallPage = () => {
  const conversation = useConversation({
    onMessage: (message) => {
      console.log('>>Message:', message);
    },
    onError: (error) => {
      console.log('>>Error:', error);
    },
    onStatusChange: (status) => {
      console.log('>>Status:', status);
    },
    onModeChange: (mode) => {
      console.log('>>Mode:', mode);
    },
    onCanSendFeedbackChange: (canSendFeedback) => {
      console.log('>>Can send feedback:', canSendFeedback);
    },
    onUnhandledClientToolCall: (toolCall) => {
      console.log('>>Unhandled client tool call:', toolCall);
    },
    onAgentChatResponsePart: (part) => {
      console.log('>>Agent chat response part:', part);
    },
    onConnect: () => {
      console.log('>>Connected');
    },
    onDisconnect: () => {
      console.log('>>Disconnected');
    },
  });
  return (
    <View>
      <Button
        title="Start Conversation"
        onPress={() => {
          conversation.startSession({
            agentId: 'agent_2101k9y4xmkrf67r93qk9zbn32gn',
          });
        }}
      />
      <Button
        title="Stop Conversation"
        onPress={() => {
          conversation.endSession();
        }}
      />
    </View>
  );
};
const TestCallPageWrapper = () => {
  return (
    <ElevenLabsProvider>
      <TestCallPage />
    </ElevenLabsProvider>
  );
};

export default TestCallPageWrapper;
