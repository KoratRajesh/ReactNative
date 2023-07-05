import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  ChatMessagesScreenStackParamList,
  HomeScreenTabParamList,
  ProfileVerificationScreenStackParamList,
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
  'ProfileVerification',
  'Invite',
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
  ProfileVerification: NavigatorScreenParams<ProfileVerificationScreenStackParamList>;
};

export { PostOnboardingFlowRoutes };
export type { PostOnboardingFlowRoute, PostOnboardingFlowStackParamList };
