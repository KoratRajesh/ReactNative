const AIBotFlowRoutes = [
  'IntroScreen',
  'PersonaSelectionScreen',
  'AIChatScreen',
  'SelectedChatMessage',
] as const;

type AIBotFlowRoute = typeof AIBotFlowRoutes[number];
type AIBotFlowStackParamList = {
  IntroScreen: undefined;
  PersonaSelectionScreen: undefined;
  AIChatScreen: {
    chatroomId: string;
  };
  SelectedChatMessage: undefined;
};

export { AIBotFlowRoute };
export type { AIBotFlowRoutes, AIBotFlowStackParamList };
