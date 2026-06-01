import { CustomerSupportMessageList } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Dispatch, SetStateAction } from 'react';
import { IntroOptionType } from './screens/SchmoozeIntroGuide/types';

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
  'NameGenderFormNonAd',
  'GenderForm',
  'AgeForm',
  'AgeFormNonAd',
  'Profession',
  'PhotoUpload',
  'MediaPicker',
  'AlbumPicker',
  'RejectedPhotoUpload',
  'Incognito',
  'ArtistPreferences',
  'WatchlistPreferences',
  'Schmoozer',
  'MatchPreferencesInit',
  'MatchPreferences',
  'DatingIntention',
  'Prompts',
  'AddPrompts',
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
  'AiPhotoPickerInstructions',
  'FullGalleryAccess',
  'VoiceInput',
  'MatchMakerOnboardingChat',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  AlbumPicker: { onSelectAlbum: (albumId: string, albumName: string) => void };
  AgeForm: undefined;
  AgeFormNonAd: undefined;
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
  MediaPicker: {
    maxLimit: number;
    onSelectPhotos: (photos: string[]) => void;
    isOnboarding: boolean;
  };
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  DatingIntention: undefined;
  Prompts: undefined;
  AddPrompts: {
    promt: string;
    response: string;
    index: number;
    isOnboarding?: boolean;
    source?: string;
    bioOnly?: boolean;
  };
  MemeSwipeFUE: undefined;
  MemeVibe: undefined;
  MemeVibeInit: undefined;
  LocationBlocker: {
    header: string;
    currentCity: string;
  };
  NameGenderForm: undefined;
  NameGenderFormNonAd: undefined;
  NewCityLocation: {
    header: string;
    city: string;
  };
  CsAdminMessages: {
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
  NotificationPermission: { showProgress?: boolean };
  CameraCapture: { callback: (uri: string) => void };
  AiPhotoPickerInstructions: undefined;
  VoiceInput: { type: 'about_me' | 'ideal_match'; onSuccess?: () => void };
  MatchMakerOnboardingChat: {
    type: 'about_me' | 'ideal_match';
  };
  SchmoozeIntroGuideStories: {
    initial: IntroOptionType;
  };
  SchmoozeIntroGuide: undefined;
};
