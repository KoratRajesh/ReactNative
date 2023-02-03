import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

import { HomeScreenTabParamList } from './screens';

export const PostOnboardingFlowRoutes = [
  'Home',
  'UserProfileEdit',
  'UserProfileOverview',
] as const;
export type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];

export type PostOnboardingFlowStackParamList = {
  Home: BottomTabScreenProps<HomeScreenTabParamList>;
  UserProfileOverview: undefined;
  UserProfileEdit: undefined;
};
