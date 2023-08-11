export const UserProfileScreenRoutes = [
  'UserProfileDetails',
  'UserProfileEdit',
  'UserProfileOverview',
  'UserProfileBookmarks',
  'CreateHandle',
] as const;
export type UserProfileScreenRoute = typeof UserProfileScreenRoutes[number];

export type UserProfileScreenStackParamList = {
  UserProfileDetails: undefined;
  UserProfileEdit: undefined;
  UserProfileOverview: undefined;
  UserProfileBookmarks: undefined;
  CreateHandle: undefined;
  UserPurchaseDetails: undefined;
  UserPurchaseManage: undefined;
  UserPurchaseCancel: undefined;
};
