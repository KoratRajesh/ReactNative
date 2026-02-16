import { AIBotV2Message } from '@api/v1/ai-bot/types';

export const AIBotV2Routes = [
  'PersonaSelectionScreen',
  'ChatScreen',
  'CallScreen',
  'SelectedMessage',
] as const;
export type AIBotV2Route = typeof AIBotV2Routes[number];
export type AIBotV2StackParamList = {
  PersonaSelectionScreen: { isRoot?: boolean };
  ChatScreen: {
    chatroomId: string;
    selectedAgentIndex: number;
  };
  SelectedMessage: {
    message: AIBotV2Message;
    coordinates: {
      pageX: number;
      pageY: number;
    };
    isSentBySelf: boolean;
    height: number;
    width: number;
    reply: (message: AIBotV2Message) => void;
    chatroomId?: string;
    personaId?: number;
    abVariant?: string;
  };
  CallScreen: {
    selectedAgentIndex: number;
  };
};
