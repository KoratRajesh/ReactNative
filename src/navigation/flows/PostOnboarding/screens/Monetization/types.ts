const MonetizationFlowRoutes = ['Pricing'] as const;

type MonetizationFlowRoute = typeof MonetizationFlowRoutes[number];
type MonetizationFlowStackParamList = {
  Pricing: undefined;
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };
