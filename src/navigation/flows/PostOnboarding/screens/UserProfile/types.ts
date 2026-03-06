import { BioPromtType } from './screens/UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';
import { PurchasableGroupTypes } from '@types';

export const UserProfileScreenRoutes = [
  'UserProfileDetails',
  'UserProfileEdit',
  'UserProfileOverview',
  'UserProfileBookmarks',
  'CreateHandle',
] as const;
export type UserProfileScreenRoute = typeof UserProfileScreenRoutes[number];
export type EditProfileSectionEnum =
  | 'photos'
  | 'prompts'
  | 'aboutMe'
  | 'bingelist'
  | 'artists'
  | 'verify'
  | 'profession'
  | 'insights'
  | 'interests'
  | 'religiousBeliefs'
  | 'hometown';

export type ProfileCompletionFieldType =
  | 'photos'
  | 'pronoun'
  | 'work'
  | 'college'
  | 'hometown'
  | 'languages'
  | 'religiousBeliefs'
  | 'height'
  | 'drinking'
  | 'smoking'
  | 'interests'
  | 'moviesShows'
  | 'playlist'
  | 'bio'
  | 'prompts'
  | 'verification';

export type PhotoPendingAction = {
  isUpdate: boolean;
  photos: {
    uri: string;
    caption: string;
    userMediaId?: number;
    uuid: string;
  }[];
  options?: { openAddImage?: boolean };
  flow?: 'gallery' | 'camera' | 'ai_photo_picker';
  selectedPhoto?: {
    uuid: string;
    id?: number;
    caption?: string;
  };
};

export type UserProfileScreenStackParamList = {
  UserProfileDetails: undefined;
  UserProfileEdit: {
    addPhoto?: boolean;
    incognitoStatus?: boolean;
    openCompletetionModal?: boolean;
    scrollToSection?: EditProfileSectionEnum;
    openSelfProfile?: boolean;
    openDatingIntentions?: boolean;
    openFrom?: 'profile_landing' | 'Global Ai Search' | undefined;
    openReligiousBeliefs?: boolean;
    openInterests?: boolean;
  };
  UserProfileOverview: {
    initialCard?: PurchasableGroupTypes;
    openBoostProfile?: boolean;
    showBoostPurchaseSuccess?: boolean;
    source?: string;
  };
  UserProfileBookmarks: undefined;
  CreateHandle: undefined;
  UserPurchaseDetails: undefined;
  UserPurchaseManage: undefined;
  UserPurchaseCancel: undefined;
  EditArtistPreferences: undefined;
  UserProfileIncognito: undefined;
  AddPrompts: {
    type: BioPromtType;
    promt: string;
    response: string;
    index: number;
    matchUserPic?: string;
    onPromtSave?: (boolean) => void;
    showToast?: boolean;
    showFeedbackButton?: boolean;
    bioOnly?: boolean;
    isOnboarding?: boolean;
    openProfileCompletion?: boolean;
  };
  ProfileCompletion: {
    field: ProfileCompletionFieldType;
    sourceName?: string;
    pendingAction?: PhotoPendingAction;
  };
};
