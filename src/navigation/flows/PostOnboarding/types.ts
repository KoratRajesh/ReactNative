import type {
  // BehaviorScoreScreenStackParamList,
  ChatMessagesScreenStackParamList,
  CsScreenStackParamList,
  DeleteFlowStackParamList,
  HomeScreenTabParamList,
  InviteYourCrushStackParamList,
  MpiScreenStackParamList,
  ProfileVerificationScreenStackParamList,
  SharedScreenStackParamList,
  UGCScreenStackParamList,
  UnderageScreenStackParamList,
  UserProfileScreenStackParamList,
} from './screens';
import type {
  ProfileCompletionFieldType,
  PhotoPendingAction,
} from './screens/UserProfile/types';
import type {
  ChatRoom,
  DateStampMessage,
  DropoffOffersSourceName,
  Intervention,
  MatchActionType,
  Message,
  PurchasableGroupTypes,
  PurchaseFlowSourceName,
} from '@types';
import { LocationPromptMeta, UserMoveRegion } from '@api/v3/users/types';
import { MatchProfile, MatchUgcMemes } from '@api/v3/matches/types';

import { AIBotV2StackParamList } from './screens/Home/screens/AiBotV2/types';
import { FetchFlowProductsResponse } from '@api/v1/products/types';
import { MonetizationFlowStackParamList } from './screens/Monetization';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { PreferenceTypes } from './screens/Preferences/types';
import { Profile } from '@api/v3/matches/types';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { SectionType } from '@api/v1';
import { IntroOptionType } from './screens/IntroGuide/types';

export type PostOnboardingFlowNavigationProp = Props['navigation'];
export type PaymentSuccessModalData = {
  title: string;
  showModal: boolean;
  item_type: ItemType;
  body: string;
  body2?: string;
};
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

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

export type PostOnboardingNavigationProp = Props['navigation'];

export type ItemType = PurchasableGroupTypes | '';
const PostOnboardingFlowRoutes = [
  'AllChats',
  'ArchivedChats',
  'Chat',
  'Home',
  'Invite',
  'MatchFeedback',
  'MatchProfile',
  'MatchSuccess',
  'MatchSuggestion',
  'ShortcutMatch',
  'PokeProfile',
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
  'InviteYourCrush',
  'NotificationCenter',
  'Preferences',
  'MemePersonalityInsights',
  'MediaPreviews',
  'AiPhotoPickerInstructions',
  'MatchLocation',
  'AISchmoozedYouSearch',
  'AISchmoozedYouSearchHistory',
  'NewAiProfileRevealView',
  'RevealPendingMatches',
  'RevealOraclePendingMatches',
  'PhotoCaption',
  'ProfileVoiceInput',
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
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  AllChats: { type: 'matches' | 'friends' };
  ArchivedChats: undefined;

  ChatMatchGuide: { screen: 'chat' | 'global' };
  ChatMessages: NavigatorScreenParams<ChatMessagesScreenStackParamList>;
  Compliment: {
    section: SectionType;
    index: number;
    flow: 'popular-nudge' | 'normal';
    nudgePrompted: boolean;
    memes?: MatchUgcMemes[];
    startTime: number;
    profileID?: number;
    userProfile?: MatchProfile;
    undoProfile?: MatchProfile;
    aiSearchProfile?: MatchProfile;
    onClose?: () => void;
    fromAICompliment: boolean;
    sourceName: PurchaseFlowSourceName;
    undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
  };

  Delete: NavigatorScreenParams<DeleteFlowStackParamList>;

  FAQ: undefined;

  EditArtistPreferences: undefined;
  EditWatchlistPreferences: undefined;

  Home: NavigatorScreenParams<HomeScreenTabParamList>;
  LocationBlocker: undefined;

  MatchProfile: {
    chatRoomId: ChatRoom['chatRoomId'];
    userId: number;
    from?: string;
    showRematch?: boolean;
    name?: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    usermatchType?: MatchActionType;
    createdOn?: number;
    showDeletedModal?: () => void;
    chatIdeaCallback?: () => void;
    otherUserPronoun?: string;
    onPressSendReply?: (meta: ProfileSectionReplyMeta) => void;
  };
  MatchFeedback: {
    userId: number;
    from?: string;
  };
  MatchLocation: { source?: string };
  MatchSuccess: {
    chatRoomId: ChatRoom['chatRoomId'];
    matchId: number;
    matchName: string;
    matchProfilePicUrl: string;
    variant: 'blue' | 'green';
    action: string;
  };
  MatchSuggestion: {
    type: 'pending' | 'schmooze';
    parent: 'meme-swipe' | 'match-fue';
    exhaustionProfileId?: number;
    onPressSnooze?: () => void;
    userProfile?: MatchProfile;
    pokeProfile?: MatchProfile;
    showPopularModal?: boolean;
    quickAction?: 'schmooze' | 'ai-compliment' | 'supervibe' | 'is-the-one';
    undoProfile?: MatchProfile;
    undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
    animation?: 'slide_from_bottom' | 'slide_from_left';
    globalSearchSelectedProfile?: MatchProfile;
    screenType?:
      | 'U1_AI_SEARCH_REVEAL'
      | 'U1_AI_SEARCH_PENDING'
      | 'U1_ORACLE_CURATED_REVEAL'
      | 'U1_ORACLE_CURATED_PENDING';
    props?: Record<string, unknown>;
    curationId?: string;
    searchQuery?: string;
  };
  ShortcutMatch: {
    type: 'pending' | 'schmooze';
    parent: 'meme-swipe' | 'match-fue';
    exhaustionProfileId?: number;
    onPressSnooze?: () => void;
    userProfile?: MatchProfile;
    showPopularModal?: boolean;
    quickAction?: 'schmooze' | 'ai-compliment' | 'supervibe' | 'is-the-one';
    undoProfile?: MatchProfile;
    undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
  };
  PokeProfile: {
    type: 'pending' | 'schmooze';
    parent: 'meme-swipe' | 'match-fue';
    exhaustionProfileId?: number;
    onPressSnooze?: () => void;
    userProfile?: MatchProfile;
    pokeProfile?: MatchProfile;
    showPopularModal?: boolean;
    undoProfile?: MatchProfile;
  };

  MatchFUE: undefined;
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void | Promise<void>;
    isOnboarding: boolean;
    freestyleCrop?: boolean;
    showMultipleSelection?: boolean;
    viewOncePhotoEnabled?: boolean;
    withCaption?: boolean;
  };
  CameraCapture: {
    callback: (uri: string, caption?: string[], isViewOnce?: boolean) => void;
    compress?: number;
    withCaption?: boolean;
    viewOncePhotoEnabled?: boolean;
  };
  MemeSwipeFUE: { showRelate: boolean };
  Monetization: NavigatorScreenParams<MonetizationFlowStackParamList>;

  OtherTGLocations: {
    userRegion: UserMoveRegion;
    locationPromptMeta: LocationPromptMeta;
  };

  PersonalSettings: undefined;
  ProfileVerification: NavigatorScreenParams<ProfileVerificationScreenStackParamList>;

  RelateMeme: {
    memeInfo: {
      uri: string;
      id: number;
      contentType: 'image' | 'video';
      bookmarkId: number;
      blurhash: string;
      shareUrl: string;
      shareThumbnailUrl: string;
    };
    callbackFn: () => void;
  };
  ReactToMatch: {
    item: MatchProfile;
    indexOfMatch: number;
    from?: 'schmoozedYou' | 'shortcut' | 'aiSearch' | 'undo_snooze';
  };

  SchmoozeGuide: { guideType: 'meme' | 'match' | 'schmooze' };
  MyMemesPreview: {
    otherUserId: number;
    index: number;
    flow: 'pendingMatch' | 'schmoozedYou';
    profileNudgePrompted: boolean;
  };
  Shared: NavigatorScreenParams<SharedScreenStackParamList>;
  SingleMeme: { meme: ShareableItem; onNavigateBack?: (number) => void };

  DropoffOffers: {
    flowName: string;
    groupType: string;
    showSurpeise: boolean;
    screenDetails?: FetchFlowProductsResponse;
    source: DropoffOffersSourceName;
    otherUserId?: number;
    offerType: 'normal' | 'd10';
  };
  UGC: NavigatorScreenParams<UGCScreenStackParamList>;
  CustomerSupport: NavigatorScreenParams<CsScreenStackParamList>;
  Underage: NavigatorScreenParams<UnderageScreenStackParamList>;
  UserProfile: NavigatorScreenParams<UserProfileScreenStackParamList>;
  InviteYourCrush: NavigatorScreenParams<InviteYourCrushStackParamList>;

  NotificationCenter: undefined;
  MemePersonalityInsights: NavigatorScreenParams<MpiScreenStackParamList>;
  Preferences: {
    preference: PreferenceTypes;
    scrollToPauseAccount?: boolean;
    vibeSeed?: string;
    removedSeed?: () => void;
    openPrefModal?: boolean;
  };
  MediaPreviews: {
    otherUserId: number;
    field: SectionType;
    data?: MatchProfile;
    index: number;
    matchType: 'pending' | 'schmooze';
    profileNudgePrompted?: boolean;
    startTime: number;
    profileID?: number;
    userProfile?: MatchProfile;
    undoProfile?: MatchProfile;
    isPokeProfile?: boolean;
    showSendMessage?: boolean;
    onPressSendReply?: (meta: ProfileSectionReplyMeta) => void;
    sourceName?: PurchaseFlowSourceName;
    undoFrom?: 'shortcut' | 'meme-swipe' | 'global-ai-search';
    aiSearchProfile?: MatchProfile;
  };
  // BehaviorScore: NavigatorScreenParams<BehaviorScoreScreenStackParamList>;
  AiPhotoPickerInstructions: {
    maxLimit: number;
    openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
    showSuccess?: boolean;
    onSave?: (photos: string[]) => void;
  };
  PokeCompliment: {
    section: SectionType;
    index: number;
    memes?: MatchUgcMemes[];
    userProfile: MatchProfile;
    onClose?: () => void;
  };
  ScanPhotos: {
    referenceImage: string;
    maxLimit: number;
    openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
    isOnboarding?: boolean;
    onNoPhotoFound?: () => void;
    onSave?: (photos: string[]) => void;
  };
  FullGalleryAccess: {
    referenceImage: string;
    openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
    isOnboarding?: boolean;
    maxLimit: number;
    onSave?: (photos: string[]) => void;
  };
  AISchmoozedYouSearchHistory: {
    onSearchWithHistory: (history: string) => void;
    onDeleteHistory: (history: string) => void;
    source: SearchEntrySource;
  };
  WebView: {
    url: string;
    showBackButton?: boolean;
  };
  AISchmoozedYouSearch: {
    source: SearchEntrySource;
    sourceForEvent:
      | 'AISchmoozedYouSearch'
      | 'CTA'
      | 'Nav Bar'
      | 'Meme Swipe'
      | 'Shortcut - Placeholder'
      | 'Schmoozed You'
      | 'Empty Schmoozed You';
    query?: string;
  };
  NewAiProfileRevealView: {
    profile: Profile;
    onBackPress: () => void;
    flow?: string;
    props?: Record<string, unknown>;
  };
  RevealPendingMatches: undefined;
  RevealOraclePendingMatches: undefined;
  AdvancedFilters: {
    source: 'ftue' | 'floating_button' | 'top_nav' | 'edit_filter';
  };
  FilteredAllProfiles: {
    bucketId: number;
    bucketName: string;
    filterKey?: string;
  };
  Interests: {
    mode: 'edit' | 'add';
    source: 'My Profile' | 'Profile Preview' | 'Meme Swipe';
    openProfileCompletion?: boolean;
  };
  PhotoCaption: {
    isUpdate: boolean;
    flow: 'gallery' | 'camera' | 'ai_photo_picker';
    photos: {
      uri: string;
      caption: string;
      userMediaId?: number;
      uuid: string;
    }[];
    onSave: (
      photos: {
        uri: string;
        caption: string;
        userMediaId?: number;
        uuid: string;
      }[],
      options?: { openAddImage?: boolean }
    ) => void;
    selectedIndex?: number;
    showEmpty?: boolean;
  };
  PersonaSelectionScreen: NavigatorScreenParams<AIBotV2StackParamList>;
  ProfileCompletion: {
    field: ProfileCompletionFieldType;
    pendingAction?: PhotoPendingAction;
    visitedFields?: ProfileCompletionFieldType[];
  };
  ProfileVoiceInput: {
    type: 'about_me' | 'ideal_match';
    onSuccess?: (props: Record<string, unknown>) => void;
    source:
      | 'Match Maker Intro'
      | 'Match Maker'
      | 'Match Maker Result'
      | 'Schmoozed You'
      | 'Match Maker Widget'
      | 'Meme Screen Nudge'
      | 'SY - Matchmaker - Empty State';
    matchMakerSource?: string;
  };
  ProfileVoiceInputIntro: { interviewType: 'about_me' | 'ideal_match' };
  MatchMakerProfileChat: {
    type: 'about_me' | 'ideal_match';
    source:
      | 'Match Maker Intro'
      | 'Match Maker'
      | 'Match Maker Result'
      | 'Schmoozed You'
      | 'Match Maker Widget'
      | 'Meme Screen Nudge'
      | 'SY - Matchmaker - Empty State';
    onClose?: () => void;
    onSuccess?: () => void;
    matchMakerSource?: string;
  };
  MemeShareCaption: {
    meme: MemeShareCaptionMeme;
    recipients: MemeShareCaptionRecipient[];
    onSubmit: () => void;
  };
  IntroGuideStories: {
    initial: IntroOptionType;
  };
  IntroGuide: undefined;
};

export interface MemeShareCaptionMeme {
  id: number;
  shareUrl: string;
  shareThumbnailUrl?: string;
  type: 'image' | 'video';
  flow: 'ugc' | 'post';
  screen?: string;
}

export interface MemeShareCaptionRecipient {
  type: 'chatRoom' | 'contact' | 'community';
  id: string;
  name: string;
  phoneNo?: string;
  chatroomIdentifier?: string;
}

type SearchEntrySource = 'SCHMOOZED_YOU' | 'GLOBAL';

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
  ChatroomInterventionData,
  PostOnboardingFlowRoute,
  PostOnboardingFlowStackParamList,
  SearchEntrySource,
};

export interface ChatroomInterventionProps {
  interventionList: Intervention[];
}
