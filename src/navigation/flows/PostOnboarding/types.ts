import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  ChatMessagesScreenStackParamList,
  HomeScreenTabParamList,
  ProfileVerificationScreenStackParamList,
  SharedScreenStackParamList,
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
  'Invite',
  'MatchProfile',
  'MatchSuccess',
  'MatchSuggestion',
  'MemePreferences',
  'Settings',
  'Shared',
  'UserProfile',
  'ProfileVerification',
  'Invite',
  'UGC',
  'MemeSwipeFUE',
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
    variant: 'blue' | 'green';
  };
  MatchSuggestion: undefined;
  MemePreferences: undefined;
  Settings: undefined;
  MemeSwipeFUE: { showRelate: boolean };
  Invite: NavigatorScreenParams<InviteFlowStackParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
  ProfileVerification: NavigatorScreenParams<ProfileVerificationScreenStackParamList>;
  UGC: NavigatorScreenParams<UGCScreenStackParamList>;
  Shared: NavigatorScreenParams<SharedScreenStackParamList>;
};

export { PostOnboardingFlowRoutes };
export type { PostOnboardingFlowRoute, PostOnboardingFlowStackParamList };
