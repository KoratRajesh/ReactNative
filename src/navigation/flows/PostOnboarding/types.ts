import { NavigatorScreenParams } from '@react-navigation/native';

import {
  HomeScreenTabParamList,
  UserProfileScreenStackParamList,
} from './screens';

export const PostOnboardingFlowRoutes = ['Home', 'UserProfile'] as const;
export type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];

export type PostOnboardingFlowStackParamList = {
  Home: NavigatorScreenParams<HomeScreenTabParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
};
