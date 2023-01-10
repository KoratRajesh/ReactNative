export const PostOnboardingFlowRoutes = [
  'Chat',
  'ChatList',
  'MemeSwipe',
] as const;
export type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];

export type PostOnboardingFlowStackParamList = {
  Chat: { userId: number };
  ChatList: undefined;
  MemeSwipe: undefined;
};
