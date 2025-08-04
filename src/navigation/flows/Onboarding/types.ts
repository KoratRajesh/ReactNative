import { Dispatch, SetStateAction } from 'react';

import { CustomerSupportMessageList } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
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
  'MediaPickerOnboarding',
  'AlbumPickerOnboarding',
  'RejectedPhotoUpload',
  'Incognito',
  'ArtistPreferences',
  'WatchlistPreferences',
  'Schmoozer',
  'MatchPreferencesInit',
  'MatchPreferences',
  'DatingIntention',
  'Prompts',
  'AddPromptsOnboarding',
  'MemeVibe',
  'MemeLanguage',
  'MemePreferenceResults',
  'Permissions',
  'MemeSwipeFUE',
  'SchmoozeIntro',
  'IntroVibeCheck',
  'UnderageBlockerScreen',
  'NotificationPermission',
  'AppIntroVideo',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  AlbumPickerOnboarding: {
    onSelectAlbum: (albumId: string, albumName: string) => void;
  };
  AgeForm: undefined;
  AgeBlocker: {
    dobTs: string;
    isUnderageFlowActive: boolean;
    parent: 'age' | 'login';
  };
  ArtistPreferences: undefined;
  GenderForm: undefined;
  Incognito: undefined;
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  MediaPickerOnboarding: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  DatingIntention: undefined;
  Prompts: undefined;
  AddPromptsOnboarding: {
    promt: string;
    response: string;
    index: number;
  };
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
    city: string;
  };
  CsAdminMessagesOnboarding: {
    messageList: CustomerSupportMessageList;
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
  SchmoozeIntro: undefined;
  IntroVibeCheck: undefined;
  AppIntroVideo: undefined;
  UnderageBlockerScreen: undefined;
  NotificationPermission: undefined;
  CameraCaptureOnboarding: { callback: (uri: string) => void };
};
