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
  | 'Photos'
  | 'Pronoun'
  | 'Work'
  | 'College'
  | 'Hometown'
  | 'Languages'
  | 'Religious Beliefs'
  | 'Height'
  | 'Drinking'
  | 'Smoking'
  | 'Interests'
  | 'Movies / Shows'
  | 'Playlist'
  | 'Bio'
  | 'Prompts'
  | 'Verification';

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
  };
  ProfileCompletion: {
    field: ProfileCompletionFieldType;
    sourceName?: string;
  };
};
