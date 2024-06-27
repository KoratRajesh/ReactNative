const AIBotFlowRoutes = ['IntroScreen', 'PersonaSelectionScreen'] as const;

type AIBotFlowRoute = typeof AIBotFlowRoutes[number];
type AIBotFlowStackParamList = {
  IntroScreen: undefined;
  PersonaSelectionScreen: undefined;
};

export { AIBotFlowRoute };
export type { AIBotFlowRoutes, AIBotFlowStackParamList };
