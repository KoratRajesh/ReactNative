import { NativeStackScreenProps } from '@react-navigation/native-stack';

export interface Props {
  onComplete: () => void;
}
export type NavProps = NativeStackScreenProps<OnboardingFlowStackParamList>;

export type NavigationProp = NavProps['navigation'];

export const OnboardingFlowRoutes = [
  'OnboardingLocation',
  'LocationBlocker',
  'NewCityLocation',
  'OnboardingInit',
  'NameGenderForm',
  'GenderForm',
  'AgeForm',
  'Profession',
  'PhotoUpload',
  'MediaPicker',
  'AlbumPicker',
  'RejectedPhotoUpload',
  'CustomerSupportChat',
  'Incognito',
  'ArtistPreferences',
  'WatchlistPreferences',
  'Schmoozer',
  'MatchPreferencesInit',
  'MatchPreferences',
  'MemeVibe',
  'MemeLanguage',
  'MemePreferenceResults',
  'Permissions',
  'MemeSwipeFUE',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  OnboardingLocation: undefined;
  LocationBlocker: undefined;
  NewCityLocation: { city: string };
  OnboardingInit: undefined;
  NameGenderForm: undefined;
  GenderForm: undefined;
  AgeForm: undefined;
  Profession: undefined;
  PhotoUpload: { incognitoStatus: boolean };
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  RejectedPhotoUpload: {
    profilePics: string[];
    canChallenge: boolean;
  };
  CustomerSupportChat: {
    profilePic: string;
  };
  Incognito: undefined;
  ArtistPreferences: undefined;
  WatchlistPreferences: undefined;
  Schmoozer: { profilePic: string };
  MatchPreferencesInit: undefined;
  MatchPreferences: undefined;
  MemeVibeInit: undefined;
  MemeVibe: undefined;
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  Permissions: undefined;
  MemeSwipeFUE: undefined;
};
