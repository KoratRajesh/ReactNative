const AIBotFlowRoutes = [
  'PersonaSelectionScreen',
  'AIChatScreen',
  'SelectedChatMessage',
] as const;

type AIBotFlowRoute = typeof AIBotFlowRoutes[number];
type AIBotFlowStackParamList = {
  PersonaSelectionScreen: undefined;
  AIChatScreen: {
    chatroomId: string;
  };
  SelectedChatMessage: undefined;
  AIConsumedProducts: {
    botType: 'cupid' | 'roast' | 'rant' | 'sexualWellness';
  };
};

export { AIBotFlowRoute };
export type { AIBotFlowRoutes, AIBotFlowStackParamList };
