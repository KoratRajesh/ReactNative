const InviteFlowRoutes = [
  'MemeSwipe',
  'ResultLoader',
  'SwipeResult',
  'VideoFullScreen',
] as const;

type InviteFlowRoute = typeof InviteFlowRoutes[number];
type InviteFlowStackParamList = {
  MemeSwipe: {
    resetGame?: boolean;
  };
  SwipeResult: undefined;
  ResultLoader: undefined;
  VideoFullScreen: undefined;
};

export { InviteFlowRoutes };
export type { InviteFlowRoute, InviteFlowStackParamList };
