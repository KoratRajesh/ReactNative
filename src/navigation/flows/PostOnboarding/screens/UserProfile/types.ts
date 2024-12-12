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
  | 'artists'
  | 'hometown';

export type UserProfileScreenStackParamList = {
  UserProfileDetails: undefined;
  UserProfileEdit: {
    incognitoStatus?: boolean;
    openCompletetionModal?: boolean;
    scrollToSection?: EditProfileSectionEnum;
    openSelfProfile?: boolean;
    openDatingIntentions?: boolean;
  };
  UserProfileOverview: {
    initialCard?: PurchasableGroupTypes;
  };
  UserProfileBookmarks: undefined;
  CreateHandle: undefined;
  UserPurchaseDetails: undefined;
  UserPurchaseManage: undefined;
  UserPurchaseCancel: undefined;
  EditArtistPreferences: undefined;
  UserProfileIncognito: undefined;
};
