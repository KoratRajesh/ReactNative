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
  UserProfileBookmarksPreview: { index: number };
  UserProfileEdit: {
    incognitoStatus?: boolean;
    openCompletetionModal?: boolean;
    scrollToSection?: EditProfileSectionEnum;
  };
  UserProfileOverview: {
    initialCard?: 'SUBSCRIPTION' | 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES';
  };
  UserProfileBookmarks: undefined;
  CreateHandle: undefined;
  UserPurchaseDetails: undefined;
  UserPurchaseManage: undefined;
  UserPurchaseCancel: undefined;
  EditArtistPreferences: undefined;
  UserProfileIncognito: undefined;
};
