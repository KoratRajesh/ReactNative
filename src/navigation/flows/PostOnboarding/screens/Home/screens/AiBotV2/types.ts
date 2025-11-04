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
  };
  SelectedMessage: undefined;
  CallScreen: {
    chatroomId: string;
  };
};
