export interface Props {
  onComplete: () => void;
}

export const OnboardingFlowRoutes = [
  'AgeForm',
  'MatchPreferences',
  'MatchPreferencesInit',
  'MemeLanguage',
  'MemePreferenceResults',
  'MemeVibe',
  'NameGenderForm',
  'OnboardingInit',
  'Permissions',
  'PhotoUpload',
  'Profession',
  'Schmoozer',
  'RejectedPhotoUpload',
  'CustomerSupportChat',
  'GenderForm',
  'MediaPicker',
  'AlbumPicker',
  'NewCityLocation',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  AgeForm: undefined;
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  MemeVibe: undefined;
  NameGenderForm: undefined;
  OnboardingInit: undefined;
  PhotoUpload: { incognitoStatus: boolean };
  Permissions: undefined;
  Profession: undefined;
  OnboardingLocation: undefined;
  Schmoozer: { profilePic: string };
  LocationBlocker: undefined;
  ArtistPreferences: undefined;
  WatchlistPreferences: undefined;
  RejectedPhotoUpload: {
    profilePics: string[];
    canChallenge: boolean;
  };
  CustomerSupportChat: undefined;
  Incognito: undefined;
  GenderForm: undefined;
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  NewCityLocation: { city: string };
};
