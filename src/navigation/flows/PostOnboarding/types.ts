import type { NavigatorScreenParams } from '@react-navigation/native';

import type {
  ChatMessagesScreenStackParamList,
  DeleteFlowStackParamList,
  HomeScreenTabParamList,
  ProfileVerificationScreenStackParamList,
  SharedScreenStackParamList,
  UGCScreenStackParamList,
  UserProfileScreenStackParamList,
} from './screens';

import type { ChatRoom } from '@types';
import { InviteFlowStackParamList } from './screens/InviteFlow';

import { MonetizationFlowStackParamList } from './screens/Monetization';
import { UserMoveRegion } from '@api/v2/users/profiles/types';
import { MatchProfile } from '@api/v3/matches/types';
import { SectionType } from './screens/Compliment/types';
export type PurchaseNotification = {
  body: string;
  campaign_code: string;
  instance_code: string;
  item_type: ItemType;
  purchase_modal_type: string;
  show_purchase_modal: string;
  title: string;
  type: string;
};
export type ItemType =
  | ''
  | 'SUBSCRIPTION'
  | 'COMPLIMENT'
  | 'SUPERLIKE'
  | 'TWO_X_MEMES';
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
  'Monetization',
  'LocationBlocker',
  'RejectedPhotoBlocker',
  'MediaPicker',
  'AlbumPicker',
  'Delete',
] as const;

type ShareableItem = {
  bookmark: boolean;
  id: number;
  shareUrl: string;
  type: 'image' | 'video';
  ugcMemeId?: number;
  url: string;
  bookmarkId?: number;
  isFromFeed?: boolean;
  screen: string;
};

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
    action: string;
  };
  MatchSuggestion: undefined;
  MemePreferences: { vibeSeed?: string; removedSeed?: () => void };
  Settings: undefined;
  MemeSwipeFUE: { showRelate: boolean };
  Invite: NavigatorScreenParams<InviteFlowStackParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
  ProfileVerification: NavigatorScreenParams<ProfileVerificationScreenStackParamList>;
  UGC: NavigatorScreenParams<UGCScreenStackParamList>;
  Shared: NavigatorScreenParams<SharedScreenStackParamList>;
  Monetization: NavigatorScreenParams<MonetizationFlowStackParamList>;
  SingleMeme: { meme: ShareableItem; onNavigateBack?: (number) => void };
  OtherTGLocations: { userRegion: UserMoveRegion };
  LocationBlocker: undefined;
  PersonalSettings: undefined;
  ReactToMatch: { item: MatchProfile; indexOfMatch: number };
  EditArtistPreferences: undefined;
  EditWatchlistPreferences: undefined;
  Compliment: { section: SectionType; index: number };
  FAQ: undefined;
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  ChatMatchGuide: undefined;

  RelateMeme: {
    memeInfo: {
      uri: string;
      id: number;
      contentType: 'image' | 'video';
      bookmarkId: number;
      blurhash: string;
      shareUrl: string;
    };
    callbackFn: () => void;
  };
  Delete: NavigatorScreenParams<DeleteFlowStackParamList>;
};

type ChatroomInterventionData = {
  title: string;
  body1: string;
  body2: string;

  otherMeta?: {
    chatroomId?: string;
    otherUserId?: number;
    otherUserName?: string;
    otherUserUrl?: string;
  };
  matchCount: number;
  friendsCount: number;
  isMultiple: boolean;
  showModal: boolean;
  isMatch: boolean;
  multiplePhotos?: string[];
};

export { PostOnboardingFlowRoutes };
export type {
  PostOnboardingFlowRoute,
  PostOnboardingFlowStackParamList,
  ChatroomInterventionData,
};
