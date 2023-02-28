import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  HomeScreenTabParamList,
  UserProfileScreenStackParamList,
} from './screens';

import type { DateStampMessage, Message } from '@types';

const PostOnboardingFlowRoutes = ['Chat', 'Home', 'UserProfile'] as const;

type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];
type PostOnboardingFlowStackParamList = {
  Chat: {
    chatRoomId: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  };
  Home: NavigatorScreenParams<HomeScreenTabParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
};

export { PostOnboardingFlowRoutes };
export type { PostOnboardingFlowRoute, PostOnboardingFlowStackParamList };
