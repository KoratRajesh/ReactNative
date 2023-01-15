export const HomeScreenRoutes = [
  'MemeSwipe',
  'Notifications',
  'ChatList',
] as const;
export type HomeScreenRoute = typeof HomeScreenRoutes[number];

export type HomeScreenTabParamList = {
  ChatList: undefined;
  MemeSwipe: undefined;
  Notifications: undefined;
};
