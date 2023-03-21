export const HomeScreenRoutes = [
  'MatchSuggestions',
  'MemeSwipe',
  'Notifications',
  'ChatList',
] as const;
export type HomeScreenRoute = typeof HomeScreenRoutes[number];

export type HomeScreenTabParamList = {
  ChatList: undefined;
  MatchSuggestions: undefined;
  MemeSwipe: undefined;
  Notifications: undefined;
};
