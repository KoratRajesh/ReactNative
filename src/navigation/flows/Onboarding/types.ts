import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dispatch, SetStateAction } from 'react';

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
  'UnderageBlockerScreen',
  'NotificationPermission',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  AgeForm: undefined;
  AgeBlocker: { dobTs: string; isUnderageFlowActive: boolean };
  ArtistPreferences: undefined;
  CustomerSupportChat: {
    profilePic: string;
  };
  GenderForm: undefined;
  Incognito: undefined;
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  MemeSwipeFUE: undefined;
  MemeVibe: undefined;
  MemeVibeInit: undefined;
  LocationBlocker: {
    header: string;
    currentCity: string;
  };
  NameGenderForm: undefined;
  NewCityLocation: {
    header: string;
    body: string;
    city: string;
    showModal: boolean;
    highlightWordsHeader: string[];
  };
  OnboardingInit: undefined;
  OnboardingLocation: undefined;
  Permissions: undefined;
  PhotoUpload: { incognitoStatus: boolean; showPicker: boolean };
  Profession: undefined;
  RejectedPhotoUpload: {
    profilePics: string[];
    canChallenge: boolean;
    onCameraPress: () => Promise<void>;
    onGalleryPress: () => Promise<void>;
    setOperation: Dispatch<SetStateAction<'ADD' | 'UPDATE'>>;
  };
  Schmoozer: { profilePic: string };
  WatchlistPreferences: undefined;
  UnderageBlockerScreen: undefined;
  NotificationPermission: undefined;
  CameraCapture: { callback: (uri: string) => void };
};
