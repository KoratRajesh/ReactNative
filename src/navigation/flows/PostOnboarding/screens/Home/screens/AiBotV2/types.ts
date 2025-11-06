export const AIBotV2Routes = [
  'PersonaSelectionScreen',
  'ChatScreen',
  'CallScreen',
  'SelectedMessage',
] as const;
export type AIBotV2Route = typeof AIBotV2Routes[number];
export type AIBotV2StackParamList = {
  PersonaSelectionScreen: undefined;
  ChatScreen: {
    chatroomId: string;
    selectedAgentIndex: number;
  };
  SelectedMessage: {
    message: SingleAiMessage;
    coordinates: {
      pageX: number;
      pageY: number;
    };
    isSentBySelf: boolean;
    height: number;
    width: number;
  };
  CallScreen: {
    chatroomId: string;
    selectedAgentIndex: number;
  };
};

export type SingleAiMessage = {
  text: string;
};
