const AIBotFlowRoutes = [
  'IntroScreen',
  'PersonaSelectionScreen',
  'AIChatScreen',
] as const;

type AIBotFlowRoute = typeof AIBotFlowRoutes[number];
type AIBotFlowStackParamList = {
  IntroScreen: undefined;
  PersonaSelectionScreen: undefined;
  AIChatScreen: undefined;
};

export { AIBotFlowRoute };
export type { AIBotFlowRoutes, AIBotFlowStackParamList };
