import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  ChatMessagesScreenStackParamList,
  HomeScreenTabParamList,
  UGCScreenStackParamList,
  UserProfileScreenStackParamList,
} from './screens';

import type { ChatRoom } from '@types';
import { InviteFlowStackParamList } from './screens/InviteFlow';

const PostOnboardingFlowRoutes = [
  'AllChats',
  'ArchivedChats',
  'Chat',
  'Home',
  'MatchProfile',
  'MatchSuccess',
  'MatchSuggestion',
  'MemePreferences',
  'Settings',
  'UserProfile',
  'Invite',
  'UGC',
] as const;

type PostOnboardingFlowRoute = typeof PostOnboardingFlowRoutes[number];
type PostOnboardingFlowStackParamList = {
  AllChats: { type: 'matches' | 'friends' };
  ArchivedChats: undefined;
  ChatMessages: NavigatorScreenParams<ChatMessagesScreenStackParamList>;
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
  MemePreferences: undefined;
  Settings: undefined;
  Invite: NavigatorScreenParams<InviteFlowStackParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
  UGC: NavigatorScreenParams<UGCScreenStackParamList>;
};

export { PostOnboardingFlowRoutes };
export type { PostOnboardingFlowRoute, PostOnboardingFlowStackParamList };
