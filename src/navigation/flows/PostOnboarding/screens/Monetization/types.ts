const MonetizationFlowRoutes = ['Pricing'] as const;

type MonetizationFlowRoute = typeof MonetizationFlowRoutes[number];
type MonetizationFlowStackParamList = {
  Pricing: {
    groupType:
      | 'COMPLIMENT'
      | 'SUPERLIKE'
      | 'TWO_X_MEMES'
      | 'SUBSCRIPTION'
      | 'ALL';
    isSwipeable: boolean;
  };
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };
