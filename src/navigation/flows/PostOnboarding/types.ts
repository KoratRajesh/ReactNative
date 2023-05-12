import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  HomeScreenTabParamList,
  UserProfileScreenStackParamList,
} from './screens';

import type { ChatRoom, DateStampMessage, Message } from '@types';

const PostOnboardingFlowRoutes = [
  'AllChats',
  'ArchivedChats',
  'Chat',
  'Home',
  'MatchProfile',
  'MatchSuccess',
  'MatchSuggestion',
  'Settings',
  'UserProfile',
] as const;

type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];
type PostOnboardingFlowStackParamList = {
  AllChats: { type: 'matches' | 'friends' };
  ArchivedChats: undefined;
  ChatMessages: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  };
  Home: NavigatorScreenParams<HomeScreenTabParamList>;
  MatchProfile: {
    chatRoomId: ChatRoom['chatRoomId'];
    userId: number;
  };
  MatchSuccess: {
    chatRoomId: ChatRoom['chatRoomId'];
    matchId: number;
    matchName: string;
    matchProfilePicUrl: string;
  };
  MatchSuggestion: undefined;
  Settings: undefined;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
};

export { PostOnboardingFlowRoutes };
export type { PostOnboardingFlowRoute, PostOnboardingFlowStackParamList };
